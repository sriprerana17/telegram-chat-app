// Firebase Firestore Database Schema Documentation
// This file documents the structure of the database

export interface User {
  uid: string
  email: string
  displayName: string
  avatar: string
  createdAt: Date
  lastSeen?: Date
  status?: "online" | "offline" | "away"
}

export interface Conversation {
  id: string
  name: string
  participants: string[] // Array of user UIDs
  createdBy: string // UID of creator
  createdAt: Date
  lastMessage: string
  lastMessageTime: Date
  lastMessageSenderId: string
  avatar: string
  isGroup: boolean
}

export interface Message {
  id: string
  conversationId: string
  senderId: string
  senderName: string
  senderAvatar: string
  text: string
  timestamp: Date
  edited?: boolean
  editedAt?: Date
}

/*
FIRESTORE COLLECTION STRUCTURE:

/users/{uid}
  - uid: string
  - email: string
  - displayName: string
  - avatar: string
  - createdAt: timestamp
  - lastSeen: timestamp
  - status: string

/conversations/{conversationId}
  - name: string
  - participants: array of user UIDs
  - createdBy: string (user UID)
  - createdAt: timestamp
  - lastMessage: string
  - lastMessageTime: timestamp
  - lastMessageSenderId: string
  - avatar: string
  - isGroup: boolean

/conversations/{conversationId}/messages/{messageId}
  - conversationId: string
  - senderId: string
  - senderName: string
  - senderAvatar: string
  - text: string
  - timestamp: timestamp
  - edited: boolean
  - editedAt: timestamp

FIRESTORE SECURITY RULES:

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }

    // Conversations - users can read if they're participants
    match /conversations/{conversationId} {
      allow read: if request.auth.uid in resource.data.participants;
      allow create: if request.auth.uid == request.resource.data.createdBy;
      allow update: if request.auth.uid in resource.data.participants;
    }

    // Messages - users can read if they're in the conversation
    match /conversations/{conversationId}/messages/{messageId} {
      allow read: if request.auth.uid in get(/databases/$(database)/documents/conversations/$(conversationId)).data.participants;
      allow create: if request.auth.uid == request.resource.data.senderId;
      allow update, delete: if request.auth.uid == resource.data.senderId;
    }
  }
}
*/
