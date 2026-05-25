## ADDED Requirements

### Requirement: Course pack listing
The system SHALL display all available course packs in a grid/card layout, distinguishing between preset courses and custom courses.

#### Scenario: View course list
- **WHEN** user navigates to /courses
- **THEN** the system displays all course packs as cards showing: name, word count, completion percentage, and source type (preset/custom)

#### Scenario: Sort courses
- **WHEN** user selects a sort option (by name, by word count, by last practiced, by creation date)
- **THEN** the system re-orders the course list accordingly

### Requirement: Course pack creation
The system SHALL provide a course pack creation interface where users can build custom courses by adding words and sentences.

#### Scenario: Create empty course
- **WHEN** user clicks "创建课程" and enters a name and optional description
- **THEN** the system creates a new empty course pack with source "custom"

#### Scenario: Add words to course manually
- **WHEN** user types an English word in the course editor's add-word input
- **THEN** the system looks up the word from the dictionary database and adds it to the course with phonetic, definitions, and example sentences

#### Scenario: Add words to course from data source
- **WHEN** user clicks "从资源库导入" in the course editor
- **THEN** the system displays available data sources (ECDICT word lists, kajweb/dict word books, Tatoeba sentences) and allows batch selection and import

#### Scenario: Import from exam-level word list
- **WHEN** user selects an exam-level word list (e.g., CET4, CET6, IELTS) from data sources
- **THEN** the system imports all words from that list with their Chinese definitions, phonetics, and example sentences into the current course

### Requirement: Course pack editing
The system SHALL allow users to edit existing custom course packs (rename, add/remove words, reorder words).

#### Scenario: Rename course
- **WHEN** user edits a custom course's name and saves
- **THEN** the system updates the course name

#### Scenario: Remove word from course
- **WHEN** user removes a word from a custom course
- **THEN** the word is removed from the course's word list (progress data is preserved)

#### Scenario: Reorder words in course
- **WHEN** user drags and drops words to reorder them
- **THEN** the system saves the new word order

### Requirement: Course pack deletion
The system SHALL allow users to delete custom course packs with a confirmation dialog.

#### Scenario: Delete custom course
- **WHEN** user clicks delete on a custom course and confirms
- **THEN** the system removes the course pack (associated word progress data is preserved)

#### Scenario: Prevent preset course deletion
- **WHEN** user attempts to delete a preset course
- **THEN** the system does not show a delete option for preset courses

### Requirement: Course progress tracking
The system SHALL display per-course progress including: total words, words practiced, words mastered, and overall completion percentage.

#### Scenario: View course progress
- **WHEN** user views a course's detail page
- **THEN** the system shows: total word count, count per status (new/learning/mastered), and a visual progress bar showing completion percentage

### Requirement: Data source browser
The system SHALL provide a browser interface for exploring available public data sources before importing.

#### Scenario: Browse available word lists
- **WHEN** user opens the data source browser
- **THEN** the system displays available sources grouped by type: dictionary (ECDICT), word books (kajweb/dict), sentence corpus (Tatoeba)

#### Scenario: Preview word list content
- **WHEN** user selects a specific word list or exam level
- **THEN** the system shows a preview of the first 20 words with their definitions, allowing the user to decide whether to import

#### Scenario: Search within data source
- **WHEN** user types a keyword in the data source search box
- **THEN** the system filters available words/lists matching the keyword
