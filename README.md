# The Tribunal

**The Tribunal** (case TRB-JS-001) is a multi-agent web application that runs a structured hearing to answer: *Was Jon Snow justified in killing Daenerys Targaryen?*

In Phase 1, four advocates (Jon Snow, Tyrion Lannister, Daenerys Targaryen, Grey Worm) argue their positions independently. In Phase 2, three judges (Judge A: Duty and Right, Judge B: Harm and Liberty, Judge C: Power and Responsibility) rule independently. Each judge sees only the charge sheet, all four advocate arguments, and the required verdict format—never another judge's output. Finally, the user records their own verdict.

## Versions & Model Assignment

The Tribunal supports two versions selectable in the UI:

- **Version 1:** One LLM (`gemini-3.1-flash-lite`) plays all 7 participant roles.
- **Version 2:** 7 distinct LLMs, one per participant role.

| Role | Participant | Version 1 Model | Version 2 Model |
| --- | --- | --- | --- |
| `jon-snow` | Jon Snow | `gemini-3.1-flash-lite` | `gemini-3.5-flash-lite` |
| `tyrion-lannister` | Tyrion Lannister | `gemini-3.1-flash-lite` | `gemini-3.1-flash-lite` |
| `daenerys-targaryen` | Daenerys Targaryen | `gemini-3.1-flash-lite` | `gemini-3.8-flash` |
| `grey-worm` | Grey Worm | `gemini-3.1-flash-lite` | `gemini-3.5-flash` |
| `judge-a` | Judge A (Duty & Right / Kant) | `gemini-3.1-flash-lite` | `gemini-3.6-flash` |
| `judge-b` | Judge B (Harm & Liberty / Mill) | `gemini-3.1-flash-lite` | `gemini-helium` |
| `judge-c` | Judge C (Power & Responsibility / Arendt) | `gemini-3.1-flash-lite` | `gemini-4-hydrogen` |

## How to Run Locally

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env.local` file in the project root with your Google Gemini API Key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   GEMINI_MODEL=gemini-3.1-flash-lite
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Documentation & Auditing

- **Specification:** [`docs/SPEC.md`](docs/SPEC.md)
- **Audit Trail:** [`docs/audit/`](docs/audit/)
