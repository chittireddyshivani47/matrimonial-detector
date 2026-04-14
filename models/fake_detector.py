"""
AI Fake Matrimonial Profile Detector
NLP-based analysis with explainable scoring
"""

import re
from typing import Dict, List, Tuple, Optional
from datetime import datetime

class FakeProfileDetector:
    def __init__(self):
        # Red flag keywords organized by category
        self.suspicious_keywords = {
            "financial_fraud": {
                "weight": 25,
                "keywords": [
                    "send money", "transfer money", "wire transfer", "western union",
                    "moneygram", "bitcoin", "crypto", "urgent money", "loan",
                    "investment opportunity", "get rich", "lottery", "prize money",
                    "financial help", "stranded", "emergency funds", "need cash",
                    "foreign inheritance", "offshore account", "tax evasion"
                ]
            },
            "urgency_pressure": {
                "weight": 20,
                "keywords": [
                    "urgent", "immediately", "as soon as possible", "asap",
                    "don't delay", "limited time", "act now", "hurry",
                    "last chance", "before it's too late", "quick decision",
                    "no time to waste", "respond urgently", "time sensitive"
                ]
            },
            "romance_scam": {
                "weight": 22,
                "keywords": [
                    "oil rig", "military deployed", "peacekeeping", "un mission",
                    "working offshore", "merchant ship", "drilling platform",
                    "doctor without borders", "ngo worker", "diplomat",
                    "foreign posting", "international assignment"
                ]
            },
            "suspicious_contact": {
                "weight": 18,
                "keywords": [
                    "whatsapp only", "telegram only", "don't call",
                    "use this number", "contact privately", "email only",
                    "avoid family", "secret relationship", "keep private",
                    "don't tell anyone", "our secret", "hide from parents"
                ]
            },
            "unrealistic_claims": {
                "weight": 15,
                "keywords": [
                    "billionaire", "multimillionaire", "owns private jet",
                    "celebrity doctor", "famous surgeon", "world-renowned",
                    "royalty", "prince", "princess", "duke", "royal family",
                    "inherited wealth", "old money", "aristocrat",
                    "harvard medical", "oxford cambridge mit harvard simultaneously"
                ]
            },
            "identity_evasion": {
                "weight": 20,
                "keywords": [
                    "camera broken", "can't video call", "phone stolen",
                    "can't meet in person", "always traveling", "never in country",
                    "visa problem", "passport issue", "no photo available",
                    "private person", "hate photos", "shy about pictures"
                ]
            }
        }

        # Pattern checks
        self.pattern_checks = {
            "excessive_capitals": r'[A-Z]{5,}',
            "multiple_exclamation": r'!{2,}',
            "suspicious_email_pattern": r'\b[a-z]+\d{4,}@(gmail|yahoo|hotmail)\.(com|in)\b',
            "phone_in_bio": r'\b(\+\d{1,3}[-.]?)?\(?\d{3}\)?[-.]?\d{3}[-.]?\d{4}\b',
            "url_in_bio": r'https?://[^\s]+',
            "too_many_special": r'[!@#$%^&*]{3,}'
        }

        # Legitimacy boosters
        self.legitimacy_signals = [
            "family-oriented", "traditional values", "respect parents",
            "want life partner", "settle down", "start family",
            "meet in person", "family approval", "parents involved",
            "horoscope match", "same caste", "vegetarian", "teetotaler"
        ]

        # Unrealistic income thresholds by occupation (INR per month, rough estimates)
        self.occupation_income_map = {
            "teacher": 100000,
            "nurse": 80000,
            "clerk": 60000,
            "driver": 50000,
            "farmer": 40000,
            "laborer": 30000,
            "student": 20000,
            "intern": 30000,
        }

    def _check_suspicious_keywords(self, text: str) -> Tuple[float, List[str]]:
        """Detect suspicious keywords and return score + reasons"""
        text_lower = text.lower()
        score = 0.0
        reasons = []

        for category, data in self.suspicious_keywords.items():
            found = []
            for keyword in data["keywords"]:
                if keyword.lower() in text_lower:
                    found.append(keyword)

            if found:
                category_name = category.replace("_", " ").title()
                contrib = min(data["weight"], data["weight"] * (0.5 + len(found) * 0.3))
                score += contrib
                reasons.append(f"🚨 {category_name}: Found suspicious terms — '{', '.join(found[:3])}{'...' if len(found)>3 else ''}'")

        return min(score, 60), reasons  # Cap keyword contribution at 60

    def _check_patterns(self, text: str) -> Tuple[float, List[str]]:
        """Check for suspicious patterns"""
        score = 0.0
        reasons = []

        if re.search(self.pattern_checks["excessive_capitals"], text):
            score += 8
            reasons.append("⚠️ Excessive use of capital letters (common in scam messages)")

        if re.search(self.pattern_checks["multiple_exclamation"], text):
            score += 5
            reasons.append("⚠️ Multiple exclamation marks indicate pressure tactics")

        if re.search(self.pattern_checks["phone_in_bio"], text):
            score += 10
            reasons.append("📞 Phone number embedded in bio — unusual for matrimonial profiles")

        if re.search(self.pattern_checks["url_in_bio"], text):
            score += 12
            reasons.append("🔗 External URL in bio — potential phishing attempt")

        if re.search(self.pattern_checks["too_many_special"], text):
            score += 5
            reasons.append("⚠️ Unusual special character usage")

        return min(score, 30), reasons

    def _check_profile_completeness(self, profile: dict) -> Tuple[float, List[str]]:
        """Penalize incomplete or suspicious profiles"""
        score = 0.0
        reasons = []
        warnings = []

        # Bio length check
        bio = profile.get("bio", "")
        desc = profile.get("profile_description", "")
        combined_text = f"{bio} {desc}".strip()

        if len(combined_text) < 30:
            score += 15
            reasons.append("📄 Very short profile description — genuine profiles have detailed bios")
        elif len(combined_text) > 2000:
            score += 8
            reasons.append("📄 Unusually long bio — overly elaborate descriptions can indicate fabrication")

        # Age check
        age = profile.get("age", 0)
        if age < 18 or age > 80:
            score += 20
            reasons.append(f"🎂 Suspicious age: {age} — outside normal matrimonial range")
        elif age < 21:
            warnings.append(f"ℹ️ Young age ({age}) noted — verify authenticity")

        # Income vs occupation check
        income_str = profile.get("income", "").lower().replace(",", "").replace("₹", "").replace("rs", "").strip()
        occupation = profile.get("occupation", "").lower()

        for occ, max_income in self.occupation_income_map.items():
            if occ in occupation:
                # Try to extract numeric income
                numbers = re.findall(r'\d+', income_str)
                if numbers:
                    income_val = int(numbers[0])
                    # If monthly format seems too high
                    if income_val > max_income * 5 and income_val < 10000000:  # < 1 crore (annual is ok)
                        score += 12
                        reasons.append(f"💰 Income claim seems unrealistic for stated occupation ({occupation})")
                break

        # Contact info suspicion
        contact = profile.get("contact_info", "").lower()
        if contact and any(w in contact for w in ["telegram", "whatsapp only", "signal only"]):
            score += 10
            reasons.append("📱 Insists on encrypted/unofficial contact channels only")

        return min(score, 35), reasons + warnings

    def _check_legitimacy_signals(self, text: str) -> float:
        """Check for genuine profile indicators — reduce score"""
        text_lower = text.lower()
        boost = 0.0
        for signal in self.legitimacy_signals:
            if signal in text_lower:
                boost += 3
        return min(boost, 20)  # Max 20 point reduction

    def _compute_trust_score(self, fake_score: float) -> dict:
        """Compute trust score breakdown"""
        trust = 100 - fake_score
        return {
            "overall": round(trust, 1),
            "identity": round(min(100, trust + 5), 1),
            "financial": round(max(0, trust - 5), 1),
            "communication": round(trust, 1),
            "profile_quality": round(min(100, trust + 3), 1),
        }

    def _get_risk_level(self, score: float) -> str:
        if score >= 65:
            return "High"
        elif score >= 35:
            return "Medium"
        return "Low"

    def _get_recommendations(self, score: float, reasons: List[str]) -> List[str]:
        recs = []
        if score >= 65:
            recs = [
                "🚫 Do NOT share personal or financial information",
                "🔍 Perform a reverse image search on profile photos",
                "📞 Insist on video call before proceeding further",
                "👨‍👩‍👧 Involve trusted family members in verification",
                "🚨 Report this profile to the platform and authorities",
                "❌ Avoid any requests for money transfers"
            ]
        elif score >= 35:
            recs = [
                "⚠️ Proceed with caution — verify details independently",
                "📹 Request a live video call to confirm identity",
                "🔍 Verify occupation and income claims through documents",
                "👥 Check social media profiles for consistency",
                "🤝 Meet in a public place with family/friends present"
            ]
        else:
            recs = [
                "✅ Profile appears relatively genuine",
                "💡 Still verify identity before meeting in person",
                "📋 Exchange proper documentation before commitment",
                "🤝 Involve families early in the process"
            ]
        return recs

    def analyze(self, profile: dict) -> dict:
        """Main analysis function — returns structured result"""
        all_text = " ".join([
            str(profile.get("name", "")),
            str(profile.get("bio", "")),
            str(profile.get("profile_description", "")),
            str(profile.get("occupation", "")),
            str(profile.get("income", "")),
            str(profile.get("contact_info", "")),
            str(profile.get("social_links", ""))
        ])

        # Run all checks
        keyword_score, keyword_reasons = self._check_suspicious_keywords(all_text)
        pattern_score, pattern_reasons = self._check_patterns(all_text)
        completeness_score, completeness_reasons = self._check_profile_completeness(profile)
        legitimacy_reduction = self._check_legitimacy_signals(all_text)

        # Combine scores
        raw_score = keyword_score + pattern_score + completeness_score
        final_score = max(0, min(100, raw_score - legitimacy_reduction))
        final_score = round(final_score, 1)

        all_reasons = keyword_reasons + pattern_reasons + completeness_reasons

        # If clean profile
        if not all_reasons:
            all_reasons = ["✅ No significant red flags detected in this profile"]

        risk_level = self._get_risk_level(final_score)
        trust_score = self._compute_trust_score(final_score)
        recommendations = self._get_recommendations(final_score, all_reasons)

        # Score breakdown
        score_breakdown = {
            "keyword_analysis": round(keyword_score, 1),
            "pattern_analysis": round(pattern_score, 1),
            "profile_completeness": round(completeness_score, 1),
            "legitimacy_bonus": round(-legitimacy_reduction, 1)
        }

        return {
            "fake_score": final_score,
            "risk_level": risk_level,
            "risk_color": {"High": "#ef4444", "Medium": "#f59e0b", "Low": "#22c55e"}[risk_level],
            "reasons": all_reasons,
            "recommendations": recommendations,
            "score_breakdown": score_breakdown,
            "trust_score": trust_score,
            "analyzed_at": datetime.utcnow().isoformat(),
            "summary": self._generate_summary(final_score, risk_level, profile.get("name", "This profile"))
        }

    def _generate_summary(self, score: float, risk: str, name: str) -> str:
        if risk == "High":
            return f"'{name}' shows strong indicators of a fake/fraudulent profile. Immediate caution is strongly advised. Do not share personal or financial information."
        elif risk == "Medium":
            return f"'{name}' has some suspicious elements that warrant careful verification before proceeding. Exercise caution."
        else:
            return f"'{name}' appears to be a relatively genuine profile based on our analysis. Standard precautions still apply."
