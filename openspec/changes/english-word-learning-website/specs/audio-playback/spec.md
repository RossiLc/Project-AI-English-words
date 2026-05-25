## ADDED Requirements

### Requirement: Word pronunciation playback
The system SHALL play audio pronunciation for any English word using the Youdao TTS API.

#### Scenario: Play word audio from practice card
- **WHEN** user clicks the speaker icon on a practice card after answer reveal
- **THEN** the system plays the word's pronunciation via Youdao TTS (type=2 for American English by default)

#### Scenario: Play word audio from vocabulary list
- **WHEN** user clicks the speaker icon next to a word in any vocabulary list
- **THEN** the system plays the word's pronunciation

#### Scenario: Auto-play on answer reveal
- **WHEN** an answer is revealed during practice
- **THEN** the system automatically plays the word's pronunciation once

### Requirement: Sentence audio playback
The system SHALL play audio for example sentences using edge-tts as the primary TTS engine.

#### Scenario: Play sentence audio
- **WHEN** user clicks the speaker icon on an example sentence
- **THEN** the system plays the full sentence audio using edge-tts

### Requirement: Playback controls
The system SHALL provide basic playback controls including play/pause and speed adjustment.

#### Scenario: Adjust playback speed
- **WHEN** user selects a speed option (0.75x, 1x, 1.25x, 1.5x)
- **THEN** the system adjusts the audio playback speed for subsequent plays

#### Scenario: Replay audio
- **WHEN** audio playback completes and user clicks the speaker icon again
- **THEN** the system replays the audio from the beginning

### Requirement: Audio loading state
The system SHALL show a loading indicator while audio is being fetched from the TTS service.

#### Scenario: Show loading during fetch
- **WHEN** user triggers audio playback and the audio has not yet been fetched
- **THEN** the system shows a loading spinner on the speaker icon until audio begins playing

#### Scenario: Handle audio fetch failure
- **WHEN** the TTS API fails to return audio
- **THEN** the system shows an error message and offers a retry option
