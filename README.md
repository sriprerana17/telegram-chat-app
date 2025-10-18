# Nexus Workspace

A high-performance, real-time collaborative workspace platform built with Next.js 15, React 19, TypeScript, and Firebase.

## 🚀 Features

- **Real-time Collaboration**: Instant synchronization across all connected clients (<500ms latency)
- **Workspace Management**: Create and manage workspaces with team members
- **Task Management**: Create, assign, and track tasks with real-time updates
- **File Sharing**: Upload and share files (up to 5MB) with your team
- **Authentication**: Secure email/password authentication with Firebase
- **Responsive Design**: Mobile-first design that works on all devices
- **Dark Mode**: System-aware theme with manual toggle support

## 📋 Prerequisites

- Node.js 18+ or compatible runtime
- Firebase project with:
  - Authentication (Email/Password enabled)
  - Realtime Database
  - Cloud Storage
  - Analytics (optional)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd telegram-chat-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Configure environment variables**

   Create a `.env.local` file in the root directory:

   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your_project_id.firebaseio.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
   ```

4. **Configure Firebase**

   a. **Enable Authentication**:
   - Go to Firebase Console → Authentication → Sign-in method
   - Enable "Email/Password" provider

   b. **Setup Realtime Database**:
   - Go to Firebase Console → Realtime Database → Create Database
   - Choose your location
   - Start in test mode (we'll update security rules next)
   - Deploy security rules from `firebase-database-rules.json`:
     ```bash
     firebase deploy --only database
     ```

   c. **Setup Cloud Storage**:
   - Go to Firebase Console → Storage → Get Started
   - Choose your location
   - Deploy storage rules from `firebase-storage-rules.txt`:
     ```bash
     firebase deploy --only storage
     ```

5. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
telegram-chat-app/
├── app/                        # Next.js 15 App Router
│   ├── auth/                   # Authentication pages
│   ├── files/                  # File management pages
│   ├── settings/               # Settings pages
│   ├── layout.tsx              # Root layout with providers
│   ├── page.tsx                # Dashboard/Tasks page
│   └── globals.css             # Global styles
├── components/                 # React components
│   ├── ui/                     # Base UI components (Radix UI)
│   ├── dashboard/              # Dashboard components
│   ├── tasks/                  # Task components
│   ├── files/                  # File components
│   └── workspace/              # Workspace components
├── lib/                        # Core logic
│   ├── types/                  # TypeScript type definitions
│   │   └── index.ts            # All types and enums
│   ├── services/               # Firebase service layers
│   │   ├── auth.service.ts     # Authentication operations
│   │   ├── workspace.service.ts # Workspace CRUD operations
│   │   ├── task.service.ts     # Task CRUD operations
│   │   └── file.service.ts     # File upload/download operations
│   ├── contexts/               # React Context providers
│   │   ├── auth-context.tsx    # Authentication state
│   │   ├── workspace-context.tsx # Workspace state
│   │   └── theme-context.tsx   # Theme state
│   ├── hooks/                  # Custom React hooks
│   │   ├── useAuth.ts          # Authentication hook
│   │   ├── useWorkspace.ts     # Workspace hook
│   │   ├── useTasks.ts         # Tasks hook
│   │   └── useFiles.ts         # Files hook
│   ├── utils/                  # Utility functions
│   │   ├── validation.ts       # Form validation
│   │   └── helpers.ts          # Helper functions
│   ├── constants.ts            # App constants
│   ├── firebase.ts             # Firebase initialization
│   └── utils.ts                # Utility exports
├── public/                     # Static assets
├── styles/                     # Additional styles
├── firebase-database-rules.json # Realtime Database security rules
├── firebase-storage-rules.txt  # Cloud Storage security rules
└── package.json                # Dependencies
```

## 🔐 Security

### Firebase Security Rules

**Realtime Database Rules** (`firebase-database-rules.json`):
- Users can only read/write their own profile
- Workspace data is readable by members only
- Only workspace owners can manage members
- Members can create/edit tasks in their workspaces
- Task/file deletion restricted to creators or workspace owners

**Cloud Storage Rules** (`firebase-storage-rules.txt`):
- File access restricted to workspace members
- Maximum file size: 5MB
- File deletion restricted to uploader or workspace owner

### Authentication
- Email/password authentication via Firebase Auth
- Password requirements: minimum 8 characters with letters and numbers
- Secure session management with automatic token refresh

## 🎯 Key Features

### Free Tier Limits
- 1 owned workspace per user
- Up to 5 members per workspace
- 50 files per workspace
- 100MB storage per workspace
- 5MB maximum file size

### Supported File Types
- Documents: PDF (.pdf), Text (.txt), CSV (.csv)
- Images: PNG (.png), JPEG (.jpg, .jpeg), GIF (.gif)

### Task Management
- Create, edit, and delete tasks
- Assign tasks to team members
- Set priority (low, medium, high)
- Set due dates
- Add descriptions and tags
- Attach up to 5 files per task
- Real-time status updates (draft, in progress, complete)

### Real-time Synchronization
- All changes propagate to connected clients within 500ms
- Optimistic UI updates for instant feedback
- Automatic conflict resolution

## 🧪 Testing

Run tests:
```bash
npm test
```

Run linting:
```bash
npm run lint
```

Build for production:
```bash
npm run build
```

## 📊 Analytics

Firebase Analytics is integrated to track:
- Workspace creation
- Task creation and completion
- File uploads
- User engagement metrics
- Session duration

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub/GitLab/Bitbucket
2. Import project to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Firebase Hosting

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Initialize Firebase:
   ```bash
   firebase init hosting
   ```

4. Build and deploy:
   ```bash
   npm run build
   firebase deploy
   ```

## 📚 API Documentation

### Authentication Service (`lib/services/auth.service.ts`)
- `signUp(data)` - Create new user account
- `signIn(data)` - Sign in existing user
- `signOutUser()` - Sign out current user
- `resetPassword(email)` - Send password reset email
- `updateUserStatus(userId, status)` - Update user online status

### Workspace Service (`lib/services/workspace.service.ts`)
- `createWorkspace(data)` - Create new workspace
- `updateWorkspace(workspaceId, data)` - Update workspace
- `deleteWorkspace(workspaceId)` - Delete workspace
- `addMember(workspaceId, userId)` - Add team member
- `removeMember(workspaceId, userId)` - Remove team member

### Task Service (`lib/services/task.service.ts`)
- `createTask(workspaceId, data)` - Create new task
- `updateTask(workspaceId, taskId, data)` - Update task
- `deleteTask(workspaceId, taskId)` - Delete task
- `updateTaskStatus(workspaceId, taskId, status)` - Update task status

### File Service (`lib/services/file.service.ts`)
- `uploadFile(workspaceId, file)` - Upload file to storage
- `downloadFile(fileId)` - Get file download URL
- `deleteFile(workspaceId, fileId)` - Delete file

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🐛 Known Issues

- File upload progress tracking needs optimization for large files
- Dark mode toggle persistence requires local storage implementation
- Mobile sidebar animation needs performance improvement

## 🗺️ Roadmap

### Q2 2025
- [ ] Kanban board view for tasks
- [ ] Task comments and activity feed
- [ ] Recurring tasks
- [ ] Task templates

### Q3 2025
- [ ] Time tracking integration
- [ ] Calendar view
- [ ] Gantt chart visualization
- [ ] Task dependencies

### Q4 2025
- [ ] Third-party integrations (Slack, Google Calendar)
- [ ] Mobile app (React Native)
- [ ] Public API
- [ ] Workspace templates

## 💬 Support

For issues and questions:
- GitHub Issues: [Create an issue](https://github.com/your-repo/issues)
- Documentation: Check implementation progress in `IMPLEMENTATION_PROGRESS.md`

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [Radix UI](https://www.radix-ui.com/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Backend powered by [Firebase](https://firebase.google.com/)
