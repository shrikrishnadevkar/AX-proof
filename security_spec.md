# Security Specification: ProofVault

## Data Invariants
1. **Identity Integrity**: A `Project` must belong to the `userId` in `request.auth`.
2. **Relational Sync**: A `Certificate` cannot be created unless the `Project` is `verified`.
3. **Immutable Ownership**: Once a project is created, its `userId` cannot be changed.
4. **Restricted PII**: User phone numbers and emails are only visible to the owner or a paid Recruiter.
5. **System Safeguards**: The `verificationStatus` of a project is READ-ONLY for users; only an admin/backend process can update it.

## The Dirty Dozen (Attack Payloads)
1. **Shadow Join**: User A tries to create a project with User B's `userId`.
2. **Privilege Escalation**: User A tries to set `isPremium: true` in their profile.
3. **State Shortcutting**: User A tries to create a `Certificate` for an unverified project.
4. **Data Injection**: Injecting a 2MB string into project description.
5. **ID Poisoning**: Creating a project with a 2KB junk character string as ID.
6. **Orphaned Write**: Creating a certificate for a project that doesn't exist.
7. **Identity Spoofing**: Updating another user's LinkedIn profile.
8. **Field Poisoning**: Adding a `isAdmin: true` field to the user document.
9. **Scraping Attack**: Accessing all projects without a proper filter (client-side enforcement only).
10. **Timestamp Fraud**: Providing a project `createdAt` date from 2005.
11. **Payment Bypass**: Creating a `Certificate` with `hasPaid: true` without a completed `Payment` record.
12. **Recursive Cost Attack**: A user repeatedly listing projects with deep lookups.

## Test Runner (Draft)
A comprehensive test suite will verify that all 12 payloads return `PERMISSION_DENIED`.
