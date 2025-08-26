How to Run Tests and Final Output
This document provides instructions on how to run the automated tests for the Multi-Organization Contacts and Notes Application and includes the output from the final successful test run.

1. Running the Tests
To execute the entire test suite, navigate to your project's root directory in the terminal and run the following Composer Artisan command:

php artisan test

This command will run all PHPUnit tests located in the tests/Unit and tests/Feature directories. The --seed flag is included in the underlying migrate:fresh call within the test setup to ensure a clean database with all necessary roles and permissions for each test run.

2. Final Test Output
Below is the complete output from the php artisan test command, demonstrating that all tests are passing ("green").

PS E:\multi-org-app> php artisan test

  PASS  Tests\Unit\ExampleTest
  ✓ that true is true

  PASS  Tests\Feature\Auth\AuthenticationTest
  ✓ login screen can be rendered                                         0.75s
  ✓ users can authenticate using the login screen                        0.08s
  ✓ users can not authenticate with invalid password                     0.25s
  ✓ users can logout                                                     0.04s

  PASS  Tests\Feature\Auth\EmailVerificationTest
  ✓ email verification screen can be rendered                            0.03s
  ✓ email can be verified                                                0.02s
  ✓ email is not verified with invalid hash                              0.06s

  PASS  Tests\Feature\Auth\PasswordConfirmationTest
  ✓ confirm password screen can be rendered                              0.06s
  ✓ password can be confirmed                                            0.02s
  ✓ password is not confirmed with invalid password                      0.23s

  PASS  Tests\Feature\Auth\PasswordResetTest
  ✓ reset password link screen can be rendered                           0.03s
  ✓ reset password link can be requested                                 0.24s
  ✓ reset password screen can be rendered                                0.28s
  ✓ password can be reset with valid token                               0.25s

  PASS  Tests\Feature\Auth\PasswordUpdateTest
  ✓ password can be updated                                              0.07s
  ✓ correct password must be provided to update password                 0.11s

  PASS  Tests\Feature\Auth\RegistrationTest
  ✓ registration screen can be rendered                                  0.06s
  ✓ new users can register                                               0.30s

  PASS  Tests\Feature\ExampleTest
  ✓ the application returns a successful response                        0.09s

  PASS  Tests\Feature\OrganizationContactFeatureTest
  ✓ authenticated user can create an organization                        0.21s
  ✓ authenticated user can switch organizations                          0.13s
  ✓ contact can be created for current organization                      0.16s
  ✓ duplicate contact email returns 422 with flash data                  0.19s
  ✓ duplicate email in different organization is allowed                 0.13s

  PASS  Tests\Feature\ProfileTest
  ✓ profile page is displayed                                            0.03s
  ✓ profile information can be updated                                   0.02s
  ✓ email verification status is unchanged when the email address is unchanged 0.07s
  ✓ user can delete their account                                        0.04s
  ✓ correct password must be provided to delete account                  0.04s

  Tests:  30 passed (89 assertions)
  Duration: 4.23s
