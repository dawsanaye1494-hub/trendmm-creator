# Test plan

The initial source scaffold does not yet include an automated unit-test framework. Add Vitest and React Testing Library before expanding the test suite.

Minimum required tests:

1. Workspace RLS isolation: user A cannot read/write user B's workspace records.
2. Authenticated route protection after authentication is implemented.
3. Myanmar Unicode normalization preserves original text.
4. Trend scoring handles missing metrics and small sample sizes without presenting misleading certainty.
5. Provider connector errors distinguish invalid credentials, insufficient permissions, rate limits and transient failures.
6. Demo-data labels remain visible anywhere sample metrics appear.
