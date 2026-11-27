# Reviewer Checklist

Use this list while assessing a submission.

- Confirm project boots with `npm install` and `npm run dev`
- Smoke test core routes: `/`, `/merchants/[id]`, `/disputes`
- Validate integrations with mock API routes (`app/api/*`)
- Review state management implementation (Context/Zustand/React Query)
- Run `npm test` and confirm at least one meaningful test exists
- Look for accessibility, responsiveness, and alignment with Safepay theme
- Note communication clarity in README and commit messages
