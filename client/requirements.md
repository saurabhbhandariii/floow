## Packages
recharts | For stunning portfolio and stock price charts
clsx | For conditional class joining
tailwind-merge | For merging tailwind classes safely
date-fns | For formatting transaction dates

## Notes
- Assuming standard Shadcn UI components are available in `@/components/ui/*`.
- Backend uses postgres `numeric` types which return as strings, frontend hooks parse them to numbers.
- Auth is session/cookie based. Unauthenticated requests return 401.
