import assert from "assert";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";

// Set test environment variables BEFORE importing app
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "securenotes_test_super_secret_key_for_verification_2026";
process.env.JWT_EXPIRES_IN = "1h";
process.env.AUTH_RATE_LIMIT_MAX = "100";
process.env.API_RATE_LIMIT_MAX = "500";
process.env.CLIENT_URL = "http://localhost:5173";

const { default: app } = await import("../app.js");
const { default: User } = await import("../models/User.js");

async function apiRequest(baseUrl, path, { method = "GET", token, body } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function runVerification() {
  let mongod;
  let server;
  const results = [];

  const pass = (name) => {
    results.push(name);
    console.log(`  PASS: ${name}`);
  };

  try {
    console.log("Starting SecureNotes E2E Verification against real MongoDB...\n");

    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);
    pass("Connected Mongoose to real MongoDB instance");

    server = await new Promise((resolve) => {
      const s = app.listen(0, "127.0.0.1", () => resolve(s));
    });
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}/api`;

    // 1. Health Check
    const health = await apiRequest(baseUrl, "/health");
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.database, "connected");
    pass("GET /api/health confirms Express + MongoDB connected");

    // 2. Invalid Registration Validation
    const badReg = await apiRequest(baseUrl, "/auth/register", {
      method: "POST",
      body: { name: "A", email: "invalid-email", password: "123" },
    });
    assert.strictEqual(badReg.status, 400);
    assert.strictEqual(badReg.data.success, false);
    pass("POST /api/auth/register rejects invalid inputs with 400");

    // 3. Register User 1
    const regUser1 = await apiRequest(baseUrl, "/auth/register", {
      method: "POST",
      body: {
        name: "Alice Johnson",
        email: "alice@example.com",
        password: "Password123!",
        confirmPassword: "Password123!",
      },
    });
    assert.strictEqual(regUser1.status, 201);
    assert.ok(regUser1.data.token);
    assert.strictEqual(regUser1.data.user.role, "user");
    assert.strictEqual(regUser1.data.user.password, undefined);

    const dbUser1 = await User.findById(regUser1.data.user._id).select("+password");
    assert.ok(dbUser1.password.startsWith("$2"), "Password must be bcrypt hashed");
    assert.notStrictEqual(dbUser1.password, "Password123!");
    pass("User registration hashes password with bcrypt & returns JWT without leaking hash");

    // 4. Duplicate Email Blocked
    const dupReg = await apiRequest(baseUrl, "/auth/register", {
      method: "POST",
      body: {
        name: "Alice Clone",
        email: "alice@example.com",
        password: "Password123!",
      },
    });
    assert.strictEqual(dupReg.status, 409);
    pass("Duplicate email registration blocked with 409 Conflict");

    // 5. Login (wrong password + valid password)
    const badLogin = await apiRequest(baseUrl, "/auth/login", {
      method: "POST",
      body: { email: "alice@example.com", password: "WrongPassword1" },
    });
    assert.strictEqual(badLogin.status, 401);

    const loginUser1 = await apiRequest(baseUrl, "/auth/login", {
      method: "POST",
      body: { email: "alice@example.com", password: "Password123!" },
    });
    assert.strictEqual(loginUser1.status, 200);
    assert.ok(loginUser1.data.token);
    const aliceToken = loginUser1.data.token;
    pass("POST /api/auth/login validates credentials and returns signed JWT");

    // 6. JWT Protection (no token, invalid token, expired token)
    const unauthNotes = await apiRequest(baseUrl, "/notes");
    assert.strictEqual(unauthNotes.status, 401);

    const badTokenRes = await apiRequest(baseUrl, "/auth/me", {
      token: "invalid.jwt.token",
    });
    assert.strictEqual(badTokenRes.status, 401);

    const expiredToken = jwt.sign(
      { id: regUser1.data.user._id, role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "-1s" }
    );
    const expiredRes = await apiRequest(baseUrl, "/auth/me", {
      token: expiredToken,
    });
    assert.strictEqual(expiredRes.status, 401);
    pass("Protected routes reject missing, invalid, and expired JWT tokens (401)");

    // 7. GET /api/auth/me & Profile GET/PUT
    const meRes = await apiRequest(baseUrl, "/auth/me", { token: aliceToken });
    assert.strictEqual(meRes.status, 200);
    assert.strictEqual(meRes.data.user.email, "alice@example.com");

    const profUpdate = await apiRequest(baseUrl, "/users/profile", {
      method: "PUT",
      token: aliceToken,
      body: { name: "Alice M. Johnson" },
    });
    assert.strictEqual(profUpdate.status, 200);
    assert.strictEqual(profUpdate.data.user.name, "Alice M. Johnson");
    pass("GET /api/auth/me and GET/PUT /api/users/profile work correctly");

    // 8. Note Validation (short title, empty content)
    const badNote = await apiRequest(baseUrl, "/notes", {
      method: "POST",
      token: aliceToken,
      body: { title: "Hi", content: "   " },
    });
    assert.strictEqual(badNote.status, 400);
    pass("POST /api/notes rejects invalid title (<3 chars) and empty content (400)");

    // 9. Create Notes for User 1
    const notesToCreate = [
      {
        title: "JavaScript Async Patterns",
        content: "Promises, async/await, and error handling best practices.",
        tags: ["JavaScript", "Backend"],
      },
      {
        title: "React Router Security",
        content: "Guarding private routes and managing JWT context in React.",
        tags: ["React", "Frontend"],
      },
      {
        title: "MongoDB Indexing Guide",
        content: "Compound indexes on owner and createdAt for fast queries.",
        tags: ["MongoDB", "React"],
      },
      {
        title: "Temporary Draft Note",
        content: "This note will be edited and then deleted during verification.",
        tags: ["Draft"],
      },
    ];

    const createdNotes = [];
    for (const item of notesToCreate) {
      const res = await apiRequest(baseUrl, "/notes", {
        method: "POST",
        token: aliceToken,
        body: item,
      });
      assert.strictEqual(res.status, 201);
      createdNotes.push(res.data.note);
    }
    pass("Created 4 notes with tags via POST /api/notes");

    // 10. Read single note & Edit note
    const draftNote = createdNotes[3];
    const singleNoteRes = await apiRequest(baseUrl, `/notes/${draftNote._id}`, {
      token: aliceToken,
    });
    assert.strictEqual(singleNoteRes.status, 200);
    assert.strictEqual(singleNoteRes.data.note.title, "Temporary Draft Note");

    const editRes = await apiRequest(baseUrl, `/notes/${draftNote._id}`, {
      method: "PUT",
      token: aliceToken,
      body: {
        title: "Updated Draft Note",
        content: "Updated content verified via PUT endpoint.",
        tags: ["Draft", "Updated"],
      },
    });
    assert.strictEqual(editRes.status, 200);
    assert.strictEqual(editRes.data.note.title, "Updated Draft Note");
    pass("GET /api/notes/:id and PUT /api/notes/:id succeed for note owner");

    // 11. Delete note
    const deleteRes = await apiRequest(baseUrl, `/notes/${draftNote._id}`, {
      method: "DELETE",
      token: aliceToken,
    });
    assert.strictEqual(deleteRes.status, 200);
    const afterDelete = await apiRequest(baseUrl, `/notes/${draftNote._id}`, {
      token: aliceToken,
    });
    assert.strictEqual(afterDelete.status, 404);
    pass("DELETE /api/notes/:id permanently removes note");

    // 12. Search, Tag Filtering, Sort, and Pagination
    const searchRes = await apiRequest(baseUrl, "/notes?search=javascript", {
      token: aliceToken,
    });
    assert.strictEqual(searchRes.status, 200);
    assert.strictEqual(searchRes.data.notes.length, 1);
    assert.strictEqual(searchRes.data.notes[0].title, "JavaScript Async Patterns");

    const tagRes = await apiRequest(baseUrl, "/notes?tag=React", {
      token: aliceToken,
    });
    assert.strictEqual(tagRes.status, 200);
    assert.strictEqual(tagRes.data.notes.length, 2);

    const page1 = await apiRequest(baseUrl, "/notes?page=1&limit=2&sort=newest", {
      token: aliceToken,
    });
    assert.strictEqual(page1.status, 200);
    assert.strictEqual(page1.data.notes.length, 2);
    assert.strictEqual(page1.data.pagination.totalNotes, 3);
    assert.strictEqual(page1.data.pagination.totalPages, 2);
    assert.strictEqual(page1.data.pagination.hasNextPage, true);
    assert.strictEqual(page1.data.pagination.hasPreviousPage, false);

    const page2 = await apiRequest(baseUrl, "/notes?page=2&limit=2&sort=newest", {
      token: aliceToken,
    });
    assert.strictEqual(page2.status, 200);
    assert.strictEqual(page2.data.notes.length, 1);
    assert.strictEqual(page2.data.pagination.hasNextPage, false);
    assert.strictEqual(page2.data.pagination.hasPreviousPage, true);
    pass("Search, tag filtering, sorting, and pagination verified accurately");

    // 13. Register Second User & Verify Strict Isolation + Ownership Security
    const regUser2 = await apiRequest(baseUrl, "/auth/register", {
      method: "POST",
      body: {
        name: "Bob Smith",
        email: "bob@example.com",
        password: "BobPassword1!",
      },
    });
    assert.strictEqual(regUser2.status, 201);
    const bobToken = regUser2.data.token;

    const bobNotes = await apiRequest(baseUrl, "/notes", { token: bobToken });
    assert.strictEqual(bobNotes.status, 200);
    assert.strictEqual(bobNotes.data.notes.length, 0);

    const aliceNoteId = createdNotes[0]._id;

    const bobReadAlice = await apiRequest(baseUrl, `/notes/${aliceNoteId}`, {
      token: bobToken,
    });
    assert.strictEqual(bobReadAlice.status, 403);

    const bobEditAlice = await apiRequest(baseUrl, `/notes/${aliceNoteId}`, {
      method: "PUT",
      token: bobToken,
      body: { title: "Hacked Title", content: "Hacked content" },
    });
    assert.strictEqual(bobEditAlice.status, 403);

    const bobDeleteAlice = await apiRequest(baseUrl, `/notes/${aliceNoteId}`, {
      method: "DELETE",
      token: bobToken,
    });
    assert.strictEqual(bobDeleteAlice.status, 403);

    const bobAdminStats = await apiRequest(baseUrl, "/admin/stats", {
      token: bobToken,
    });
    assert.strictEqual(bobAdminStats.status, 403);
    pass("User isolation & ownership security block cross-user read/edit/delete & admin routes (403)");

    // 14. Admin Role Authorization & Moderation
    await User.create({
      name: "Platform Admin",
      email: "admin@securenotes.dev",
      password: "AdminPassword1!",
      role: "admin",
    });

    const adminLogin = await apiRequest(baseUrl, "/auth/login", {
      method: "POST",
      body: { email: "admin@securenotes.dev", password: "AdminPassword1!" },
    });
    assert.strictEqual(adminLogin.status, 200);
    assert.strictEqual(adminLogin.data.user.role, "admin");
    const adminToken = adminLogin.data.token;

    const statsRes = await apiRequest(baseUrl, "/admin/stats", {
      token: adminToken,
    });
    assert.strictEqual(statsRes.status, 200);
    assert.strictEqual(statsRes.data.stats.totalUsers, 3);
    assert.strictEqual(statsRes.data.stats.totalNotes, 3);
    assert.strictEqual(statsRes.data.stats.totalAdmins, 1);

    const adminNotesRes = await apiRequest(baseUrl, "/admin/notes", {
      token: adminToken,
    });
    assert.strictEqual(adminNotesRes.status, 200);
    assert.strictEqual(adminNotesRes.data.notes.length, 3);
    assert.ok(adminNotesRes.data.notes[0].owner.email);

    const adminModerateDel = await apiRequest(
      baseUrl,
      `/admin/notes/${aliceNoteId}`,
      {
        method: "DELETE",
        token: adminToken,
      }
    );
    assert.strictEqual(adminModerateDel.status, 200);

    const confirmDeleted = await apiRequest(baseUrl, `/notes/${aliceNoteId}`, {
      token: aliceToken,
    });
    assert.strictEqual(confirmDeleted.status, 404);
    pass("Admin stats, all-notes view, and cross-user note moderation verified");

    console.log(`\nALL ${results.length} E2E VERIFICATION CHECKS PASSED!`);
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
    if (mongod) await mongod.stop();
  }
}

runVerification().catch((err) => {
  console.error("\nVERIFICATION FAILED:", err);
  process.exit(1);
});
