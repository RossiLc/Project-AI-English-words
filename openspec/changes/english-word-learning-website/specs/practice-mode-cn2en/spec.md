## ADDED Requirements

### Requirement: Card-based practice interface
The system SHALL present practice as a series of interactive cards, one word per card, following a smooth card-flip/swipe interaction pattern.

#### Scenario: Start practice session
- **WHEN** user selects a course and clicks "开始练习"
- **THEN** the system loads words from the course (prioritizing words due for review, then new words) and presents the first practice card

#### Scenario: Practice card shows Chinese prompt
- **WHEN** a practice card is displayed
- **THEN** the card shows: the Chinese definition(s) of the word, part of speech, and an optional example sentence (Chinese only, English hidden)

### Requirement: User input and answer checking
The system SHALL provide an input field for users to type the English word, with automatic answer checking and spelling tolerance.

#### Scenario: Correct answer
- **WHEN** user types the correct English word (case-insensitive) and submits
- **THEN** the system displays a success animation (green highlight, checkmark), plays the word pronunciation, and shows the full word details

#### Scenario: Minor spelling error
- **WHEN** user types a word with 1-2 character differences from the correct answer (Levenshtein distance <= 2 for words > 4 chars)
- **THEN** the system shows the correct answer with a "close but not exact" indicator (yellow highlight), marks it as incorrect but acknowledges the attempt was close

#### Scenario: Wrong answer
- **WHEN** user types a completely incorrect word and submits
- **THEN** the system displays the correct answer with an error indicator (red highlight), and shows the word's phonetic spelling and full details

#### Scenario: Skip word
- **WHEN** user clicks "跳过" without typing an answer
- **THEN** the system reveals the correct answer and marks it as incorrect

#### Scenario: Reveal answer
- **WHEN** user clicks "显示答案" without typing
- **THEN** the system reveals the correct answer and allows the user to self-evaluate ("我答对了" / "我答错了")

### Requirement: Practice session flow
The system SHALL manage a practice session with configurable word count and completion summary.

#### Scenario: Session word selection
- **WHEN** a practice session starts
- **THEN** the system selects words using this priority: (1) words due for review (nextReviewAt <= now), (2) new words not yet practiced, (3) learning words not due for review

#### Scenario: Session progress indicator
- **WHEN** during a practice session
- **THEN** the system displays a progress bar and counter (e.g., "5/20") showing current position in the session

#### Scenario: Session completion summary
- **WHEN** all words in a session are completed
- **THEN** the system displays a summary screen showing: total words practiced, correct count, wrong count, accuracy percentage, and words that need more practice

#### Scenario: Continue practice after completion
- **WHEN** user clicks "继续练习" on the summary screen
- **THEN** the system starts a new session with the next batch of words

### Requirement: Spaced repetition scheduling
The system SHALL use a simplified spaced repetition algorithm to schedule word reviews.

#### Scenario: Schedule review after correct answer
- **WHEN** user answers a word correctly
- **THEN** the system sets nextReviewAt based on current correctCount: 1 correct → 4 hours, 2 → 1 day, 3 → 3 days, 4+ → 7 days

#### Scenario: Schedule review after wrong answer
- **WHEN** user answers a word incorrectly
- **THEN** the system sets nextReviewAt to 30 minutes from now and resets the correct streak

### Requirement: Practice card animations
The system SHALL provide smooth animations for card transitions, following julebu.co-style interactions.

#### Scenario: Card entrance animation
- **WHEN** a new practice card appears
- **THEN** the card slides in from the right with a smooth easing animation (duration ~300ms)

#### Scenario: Card exit animation after correct answer
- **WHEN** user answers correctly and moves to next card
- **THEN** the current card slides out to the left with a success visual effect

#### Scenario: Card exit animation after wrong answer
- **WHEN** user answers wrong and moves to next card
- **THEN** the current card slides out with a subtle shake + fade effect

### Requirement: Example sentence display during practice
The system SHALL show example sentences during the answer reveal phase to reinforce context learning.

#### Scenario: Show example sentence after answer
- **WHEN** the answer is revealed (correct or incorrect)
- **THEN** the system displays 1-2 example sentences with both English and Chinese, with the target word highlighted in the English sentence
