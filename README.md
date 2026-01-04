# To-Do Mobile Application (React Native)

This project is a fully functional To-Do mobile application developed using React Native and Expo.  
It is designed to demonstrate a clear understanding of mobile application fundamentals, clean UI design, state handling, and practical feature implementation.

The application focuses on real-world usability by allowing users to manage daily tasks with priorities, categories, and task status, while maintaining a clean and intuitive user experience.

---

## Application Overview

The To-Do application enables users to:
- Register and log in securely
- Create and manage daily tasks
- Assign priorities and categories to tasks
- Track task completion status
- Maintain an organized and readable task list

The project emphasizes correctness, clarity, and maintainability while avoiding unnecessary complexity

---

## Implemented Features

- User authentication flow
- Create new tasks with basic details
- View all tasks in a structured list
- Mark tasks as completed or pending
- Delete tasks when no longer required
- Task categorization for better organization
- Priority levels to highlight important tasks
- Clean and minimal user interface
- Light and dark theme support

---

## Tech Stack Used

- React Native
- Expo
- TypeScript
- Expo Router for navigation
- NativeWind (Tailwind CSS) for styling
- React Native Reusables for UI components

---

## State Management

The application uses React’s built-in state management tools to handle:
- Authentication state
- Task list state
- UI updates and interactions

State is managed in a clean and predictable manner to ensure smooth user interaction and easy future scalability.

---

## UI & Design Approach

- Minimal and distraction-free layout
- Consistent spacing and alignment
- Clear visual distinction between task states
- Priority-based task representation
- Smooth light and dark mode switching

The design choices focus on usability and readability, making the application suitable for everyday use.

---

## Project Structure Overview

The project follows an organized folder structure:

app/            contains application screens and routing  
components/     reusable UI components  
constants/      theme values and configuration  
hooks/          custom React hooks  
assets/         static assets such as images  

This structure improves readability and maintainability of the codebase.

---
## Setup and Execution

### Prerequisites

- Node.js installed
- npm, yarn, or pnpm package manager
- Android Emulator or Expo Go app

### Installation

Install dependencies:

npm install

### Run the Application

To run the development server:

```bash
    npm run dev
    # or
    yarn dev
    # or
    pnpm dev
    # or
    bun dev
```

This will start the Expo Dev Server. Open the app in:

- **Android**: press `a` to launch in the Android emulator
- **Web**: press `w` to run in a browser

You can also scan the QR code using the [Expo Go](https://expo.dev/go) app on your device. This project fully supports running in Expo Go for quick testing on physical devices.

## Adding components

You can add more reusable components using the CLI:

```bash
npx react-native-reusables/cli@latest add [...components]
```

> e.g. `npx react-native-reusables/cli@latest add input textarea`

If you don't specify any component names, you'll be prompted to select which components to add interactively. Use the `--all` flag to install all available components at once.

## Project Initialization

This project was initialized using the following command:

npx @react-native-reusables/cli@latest init -t app

This setup provides a modern React Native environment with reusable UI components and a scalable structure.

---

## Conclusion

This To-Do application demonstrates the ability to design and implement a complete mobile application using React Native.  
The project highlights practical feature implementation, clean UI design, structured code organization, and a focus on real-world usability.

It serves as a solid foundation that can be extended with additional features such as backend integration, advanced filtering, or analytics if required.