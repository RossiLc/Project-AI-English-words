## 1. Project Setup

- [ ] 1.1 Initialize Next.js 14 project with TypeScript, Tailwind CSS, and App Router
- [ ] 1.2 Install and configure shadcn/ui component library
- [ ] 1.3 Install Dexie.js for IndexedDB management
- [ ] 1.4 Set up project directory structure (app/, components/, lib/, types/, data/)
- [ ] 1.5 Configure TypeScript types for core data models (CoursePack, CourseWord, WordProgress)

## 2. Data Layer

- [ ] 2.1 Set up Dexie.js database schema with tables: coursePacks, wordProgress, cachedWords
- [ ] 2.2 Implement database initialization with default preset courses
- [ ] 2.3 Build data access layer for CRUD operations on course packs
- [ ] 2.4 Build data access layer for word progress tracking (create, update, query by status)
- [ ] 2.5 Implement data export (all progress to JSON) and import (merge from JSON) functions

## 3. Data Source Integration

- [ ] 3.1 Download and preprocess ECDICT SQLite → JSON (filter by exam tags, extract top 20K words)
- [ ] 3.2 Download and package kajweb/dict word books (CET4, CET6, IELTS as preset JSON bundles)
- [ ] 3.3 Download and preprocess Tatoeba English-Chinese sentence pairs → word-indexed lookup
- [ ] 3.4 Build data source lookup utility: given a word, return definitions + phonetic + example sentences
- [ ] 3.5 Create data source browser API: list available word lists with metadata (name, word count, exam level)

## 4. Layout and Navigation

- [ ] 4.1 Create root layout with sidebar navigation (dashboard, courses, practice, vocabulary, settings)
- [ ] 4.2 Implement responsive layout (sidebar collapses to hamburger on mobile)
- [ ] 4.3 Build theme/styling foundation matching julebu.co's clean, modern aesthetic (dark/light mode support)

## 5. Course Management Pages

- [ ] 5.1 Build course list page (/courses) with card grid layout showing name, word count, completion %
- [ ] 5.2 Build course detail page (/courses/[id]) with word list, progress stats, and "start practice" button
- [ ] 5.3 Build course creation page (/courses/create) with name, description, and word input
- [ ] 5.4 Implement word search-and-add in course editor (type English word → lookup from ECDICT → add)
- [ ] 5.5 Implement data source import modal: browse available lists → preview words → batch import
- [ ] 5.6 Implement course editing: rename, remove words, drag-to-reorder
- [ ] 5.7 Implement course deletion with confirmation dialog (custom courses only)

## 6. Vocabulary Management Page

- [ ] 6.1 Build vocabulary page (/vocabulary) with three tabs: 生词本, 复习本, 掌握列表
- [ ] 6.2 Implement word list rendering with phonetic, definition, and status badge
- [ ] 6.3 Implement word detail panel/drawer (click word → show stats: correct/wrong count, accuracy, last practiced)
- [ ] 6.4 Implement manual status override action (move word between tiers)
- [ ] 6.5 Add speaker icon for word pronunciation on each list item

## 7. Practice Mode - Core Engine

- [ ] 7.1 Build practice session word selector: prioritize review-due → new → learning words
- [ ] 7.2 Implement practice card component: Chinese definition display, hidden English answer
- [ ] 7.3 Build input field with answer submission (Enter key + submit button)
- [ ] 7.4 Implement answer checking logic: exact match (case-insensitive), fuzzy match (Levenshtein ≤ 2), wrong
- [ ] 7.5 Build answer reveal view: show correct word, phonetic, full definitions, highlight diff for close answers
- [ ] 7.6 Implement self-evaluation option when user skips or reveals answer ("我答对了" / "我答错了")

## 8. Practice Mode - Session Flow

- [ ] 8.1 Implement session progress bar and counter (e.g., "5/20")
- [ ] 8.2 Build session completion summary screen (total/correct/wrong/accuracy/needs-review list)
- [ ] 8.3 Implement "继续练习" flow: start new session with next batch
- [ ] 8.4 Add skip button and reveal answer button on practice card

## 9. Practice Mode - Spaced Repetition

- [ ] 9.1 Implement spaced repetition scheduler: correct → nextReviewAt (4h/1d/3d/7d), wrong → 30min
- [ ] 9.2 Update word progress after each answer (correctCount, wrongCount, lastPracticedAt, nextReviewAt)
- [ ] 9.3 Implement status transitions: new→learning (1+ correct), learning→mastered (3+ correct, ≥80%), mastered→learning (2 consecutive wrong)

## 10. Practice Mode - Animations and UX

- [ ] 10.1 Implement card entrance animation (slide in from right, 300ms easing)
- [ ] 10.2 Implement correct answer exit animation (slide left with green success effect)
- [ ] 10.3 Implement wrong answer exit animation (shake + fade out)
- [ ] 10.4 Add example sentence display in answer reveal phase (target word highlighted in English)

## 11. Audio Playback

- [ ] 11.1 Integrate Youdao TTS: construct URL `https://dict.youdao.com/dictvoice?audio={word}&type=2`, play via HTML5 Audio
- [ ] 11.2 Add auto-play on answer reveal during practice
- [ ] 11.3 Build speaker icon component with loading spinner state
- [ ] 11.4 Implement playback speed control (0.75x, 1x, 1.25x, 1.5x)
- [ ] 11.5 Integrate edge-tts for sentence-level audio (backend proxy or pre-generation)
- [ ] 11.6 Handle audio fetch failures with error message and retry option

## 12. Settings and Data Management

- [ ] 12.1 Build settings page with data export button (download JSON)
- [ ] 12.2 Build data import flow (upload JSON → merge → confirm)
- [ ] 12.3 Add TTS voice preference setting (American/British)
- [ ] 12.4 Add practice session size setting (10/20/30/50 words per session)

## 13. Dashboard

- [ ] 13.1 Build dashboard page (/) with today's review count, total mastered words, streak info
- [ ] 13.2 Add quick-start cards for recent courses
- [ ] 13.3 Add "今日待复习" widget showing words due for review today
