<p align="center">
  <img src="assets/images/logo.png" alt="GigFlow logo" width="120" />
</p>

<h1 align="center">GigFlow</h1>

<p align="center">
  A calendar and to-do list for gig workers, with an AI assistant you can type or talk to.<br />
  One codebase for Android, iOS, and web.
</p>

## The idea

Gig work means many small jobs, at different times, from different places. GigFlow keeps them in one list and one calendar. Tell the assistant "Add a delivery tomorrow from 4 to 5 PM" or "Delete everything on 16 December from 10 AM to 12 PM", and it does the work for you.

## Features

- **Tasks:** create, edit, complete, and delete tasks with a date, an optional time, and a priority. Filter them by status and priority.
- **Calendar:** see everything you have booked by month or week, with the to-do list of each day below it.
- **AI assistant:** ask about your schedule, or add, move, complete, and delete events in your own words. It lists the events and asks you before it deletes anything.
- **Voice:** tap the microphone and speak. You can check the text before you send it.
- **Your own free AI key:** works with Groq or Gemini. Add several keys, and the next one takes over when one reaches its free limit.
- **Account:** sign up with email and password, set your name, and choose a light or dark theme.
- **Offline reading:** your saved tasks stay visible without a connection. Changes need a connection.

## Screenshots

| Sign in                                                                     | Create account                                                                                                  | Tasks                                                                                     |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/sign-in.png" alt="Sign-in screen" width="240" /> | <img src="docs/screenshots/sign-up.png" alt="Sign-up screen with an optional AI assistant setup" width="240" /> | <img src="docs/screenshots/tasks.png" alt="Task list with a progress card" width="240" /> |

| Month                                                                                                             | Week                                                                                                    | New task                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/calendar-month.png" alt="Month view with the tasks of the selected day" width="240" /> | <img src="docs/screenshots/calendar-week.png" alt="Week view with the tasks of each day" width="240" /> | <img src="docs/screenshots/new-task.png" alt="Form with title, date, time, priority, and description" width="240" /> |

| Assistant                                                                                                        | Voice                                                                                   | Delete with confirmation                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/assistant.png" alt="Chat in which the assistant adds and moves events" width="240" /> | <img src="docs/screenshots/voice.png" alt="Chat while it records speech" width="240" /> | <img src="docs/screenshots/delete-confirmation.png" alt="The assistant lists two events and asks before it deletes them" width="240" /> |

| Settings                                                                                                | Profile                                                                                         | AI keys                                                                                             |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/settings.png" alt="Settings with profile, theme, and AI keys" width="240" /> | <img src="docs/screenshots/profile.png" alt="Profile screen with name and email" width="240" /> | <img src="docs/screenshots/ai-keys.png" alt="Screen for adding Groq and Gemini keys" width="240" /> |

| Dark mode                                                                              | Edit task                                                                             |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/tasks-dark.png" alt="Task list in dark mode" width="240" /> | <img src="docs/screenshots/edit-dark.png" alt="Edit form in dark mode" width="240" /> |

## Privacy and security

- Each person can read and change only their own tasks. [`firestore.rules`](firestore.rules) enforces this on the server, and automated tests cover the rules.
- AI keys stay on the device and never go to the GigFlow database. Phones keep them in the system keychain or keystore. Browsers keep them encrypted, which is weaker protection than a phone offers.
- When you use the assistant, your question, your events, and your voice recording go to the AI provider you chose.

## Built with

Expo SDK 58, React Native, TypeScript, Expo Router, React Native Paper, Zustand, React Hook Form, Zod, Firebase Authentication, and Cloud Firestore.

The code is split by feature into `domain`, `data`, and `presentation` layers. ESLint enforces the boundaries between them.

## Run it locally

1. Install the dependencies:

   ```sh
   npm ci
   ```

2. Copy `.env.example` to `.env`, and add the web configuration of your own Firebase project.
3. Publish [`firestore.rules`](firestore.rules) in the Firebase console, under **Firestore Database > Rules**.
4. Start the app:

   ```sh
   npx expo start
   ```

5. To use the assistant, add a free [Groq](https://console.groq.com/keys) or [Gemini](https://aistudio.google.com/apikey) key in **Settings > AI keys**.

Run `npm run check` for the type check, lint, format check, and tests.
