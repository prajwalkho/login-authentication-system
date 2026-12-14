# Northstar Login Authentication System

A self-contained front-end demonstration of registration, login, and a protected dashboard using HTML, CSS, and JavaScript.

## Run it

Web Crypto is used for salted password hashing. Serve this folder from `localhost` (or deploy it over HTTPS) rather than opening the HTML files directly. For example, from this folder run `python -m http.server 8000`, then visit `http://localhost:8000`.

## Features

- Register with a username, email, and password.
- Enforce a minimum of 8 characters and at least one number.
- Reject duplicate usernames and email addresses (case-insensitive).
- Sign in with either username or email; failures use a single generic message.
- Hash passwords with SHA-256 and an individual random salt before saving them in localStorage.
- Keep the signed-in state in sessionStorage, guard the dashboard, and clear the state on sign-out.
- Validate required fields and provide responsive layouts and password visibility controls.

## Storage and security scope

This is a learning demo, not production authentication. Browser-side storage can be edited or read by code running on the same origin, and SHA-256 is not a password-specific key derivation function. A production system should verify credentials on a server, use a password hashing function such as Argon2id, scrypt, or bcrypt, and issue a server-managed session using secure, HttpOnly, SameSite cookies. MDN explains [session management](https://developer.mozilla.org/en-US/docs/Web/Security/Authentication/Session_management) and [HTTP cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies).

The client-side flow is informed by this [JavaScript and localStorage login tutorial](https://www.youtube.com/watch?v=W-12LY5AWGA). The tutorial is a reference for the demo pattern; the salted hashing and limitations are documented here.

## Reset demo data

Use browser developer tools to remove `northstar.users.v1` from localStorage and `northstar.session.v1` from sessionStorage for the local origin.
