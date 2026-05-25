## ADDED Requirements

### Requirement: Three-tier vocabulary progress tracking
The system SHALL track each word's learning progress with three statuses: "new" (生词), "learning" (复习中), and "mastered" (已掌握).

#### Scenario: Word starts as new
- **WHEN** a user encounters a word for the first time in any course
- **THEN** the system creates a progress record with status "new", correctCount=0, wrongCount=0

#### Scenario: Word moves from new to learning
- **WHEN** a user answers a "new" word correctly at least once
- **THEN** the system updates the word status to "learning"

#### Scenario: Word moves from learning to mastered
- **WHEN** a user answers a "learning" word correctly 3 or more times with a correct rate >= 80%
- **THEN** the system updates the word status to "mastered"

#### Scenario: Word regresses from mastered to learning
- **WHEN** a user answers a "mastered" word incorrectly 2 consecutive times
- **THEN** the system updates the word status back to "learning"

### Requirement: Vocabulary list views
The system SHALL provide three separate list views for vocabulary management: 生词本 (new words), 复习本 (review list), and 掌握列表 (mastered list).

#### Scenario: View new words list
- **WHEN** user navigates to the vocabulary page and selects "生词本" tab
- **THEN** the system displays all words with status "new", sorted by most recently added

#### Scenario: View learning words list
- **WHEN** user navigates to the vocabulary page and selects "复习本" tab
- **THEN** the system displays all words with status "learning", sorted by next review time (earliest first)

#### Scenario: View mastered words list
- **WHEN** user navigates to the vocabulary page and selects "掌握列表" tab
- **THEN** the system displays all words with status "mastered", sorted by mastered date (most recent first)

### Requirement: Word progress statistics
The system SHALL display learning statistics for each word including: total practice count, correct count, wrong count, correct rate, and last practiced time.

#### Scenario: View word progress details
- **WHEN** user taps/clicks on a word in any vocabulary list
- **THEN** the system displays a detail panel showing: correctCount, wrongCount, correct rate percentage, and lastPracticedAt timestamp

### Requirement: Manual status override
The system SHALL allow users to manually change a word's status between any of the three tiers.

#### Scenario: Manually mark word as mastered
- **WHEN** user selects a word and chooses "标记为已掌握"
- **THEN** the system updates the word status to "mastered" regardless of current progress

### Requirement: Data export and import
The system SHALL allow users to export all vocabulary progress data as a JSON file and import it back.

#### Scenario: Export progress data
- **WHEN** user clicks "导出数据" in settings
- **THEN** the system downloads a JSON file containing all WordProgress records

#### Scenario: Import progress data
- **WHEN** user uploads a previously exported JSON file
- **THEN** the system merges the imported data with existing records, keeping the most recent data for conflicts
