package domain

// TODO(auth): domain errors. The http adapter maps them to status codes.
//
//   ErrInvalidCredentials -> 401 "invalid_credentials" (same for unknown user and wrong password)
//   ErrPendingApproval    -> 403 "pending_approval"   (frontend sends the user to /pending)
//   ErrUsernameTaken      -> 409 "username_taken"
//   ErrNotFound           -> 404
//   *ValidationError      -> 400 "validation_failed" (copy from quest/domain)
