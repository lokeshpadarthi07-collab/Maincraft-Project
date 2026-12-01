import { Check, Circle } from "lucide-react";
import { evaluatePasswordStrength } from "../utils/validators";

export default function PasswordStrength({ password }) {
  if (!password) return null;

  const { score, label, level, checks } = evaluatePasswordStrength(password);

  return (
    <div className="password-strength">
      <div className="strength-header">
        <span>Password strength</span>
        <strong className={`strength-label ${level}`}>{label}</strong>
      </div>
      <div className="strength-bars">
        {[1, 2, 3, 4, 5].map((segment) => (
          <span
            key={segment}
            className={`strength-bar ${score >= segment ? `filled ${level}` : ""}`}
          />
        ))}
      </div>
      <ul className="strength-checklist">
        <li className={checks.minLength ? "met" : ""}>
          {checks.minLength ? <Check size={12} /> : <Circle size={12} />}
          <span>6+ characters</span>
        </li>
        <li className={checks.hasLower && checks.hasUpper ? "met" : ""}>
          {checks.hasLower && checks.hasUpper ? <Check size={12} /> : <Circle size={12} />}
          <span>Upper &amp; lowercase</span>
        </li>
        <li className={checks.hasNumber ? "met" : ""}>
          {checks.hasNumber ? <Check size={12} /> : <Circle size={12} />}
          <span>At least 1 number</span>
        </li>
        <li className={checks.hasSpecial ? "met" : ""}>
          {checks.hasSpecial ? <Check size={12} /> : <Circle size={12} />}
          <span>Special symbol</span>
        </li>
      </ul>
    </div>
  );
}
