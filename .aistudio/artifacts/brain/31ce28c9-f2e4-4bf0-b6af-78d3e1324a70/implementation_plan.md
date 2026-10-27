# Implementation Plan - Gmail Integration & Automated Mail System for listco.work

## Overview
We will implement a complete Gmail and email notification management system in `listco.work` using the Google Gmail API and Firebase Google Auth. 

## Scope of Features Selected by User:
1. **Üyelik Kaydı ve Onay Bildirimleri**: Send automatic approval and registration emails when new members or corporate teams sign up.
2. **Aylık Abonelik ve Fatura Takibi Mailleri**: Automated monthly statement and billing reminder emails for coworking memberships.
3. **QR Check-in ve Giriş Çıkış Bildirimleri**: Instant email notifications to venue managers and users when a QR code turnstile check-in or exit occurs.
4. **Aktif Etkinlikler ve Duyurular Listesi**: A dedicated Gmail Inbox & Luma Events mail center where users can view their recent emails, active community event notifications, and compose/send emails directly.

---

## Proposed Code Changes

### 1. Gmail Service (`src/services/gmailService.ts`)
- Implement `initAuth`, `googleSignIn`, `getAccessToken`, `logout`.
- Implement API helpers:
  - `listGmailMessages(accessToken)`
  - `getGmailMessage(accessToken, messageId)`
  - `sendGmailMessage(accessToken, to, subject, body)`

### 2. AppContext Integration (`src/context/AppContext.tsx`)
- Add Gmail authentication state (`gmailUser`, `gmailAccessToken`, `isGmailAuthenticated`).
- Add mail dispatch functions for:
  - Membership approval email.
  - Monthly billing tracking statement email.
  - QR check-in activity email.
  - Active event announcement email.

### 3. Dedicated Gmail & Notifications Hub (`src/pages/GmailCenterPage.tsx`)
- Build a polished, user-friendly "Gmail & Bildirim Merkezi" tab/page allowing users to:
  - Connect with Google Workspace (Sign in with Google).
  - View inbox messages and recent event/membership notifications.
  - Trigger automated test emails (Membership Approval, Monthly Bill, QR Check-in notification) with user confirmation modals.

### 4. Navigation & Header Update
- Add a "Gmail Merkezi" button in the Header and user menu.

---

## Verification Plan

### Automated Checks
- Run `lint_applet` (`tsc --noEmit`).
- Run `compile_applet` (`npm run build`).

### Manual Verification
- Test Google authentication flow.
- Verify message loading and email dispatch features with confirmation dialogs.
