## ADDED Requirements

### Requirement: ECDICT dictionary integration
The system SHALL integrate ECDICT as the primary dictionary data source, providing 770K+ English words with Chinese translations.

#### Scenario: Word lookup from ECDICT
- **WHEN** the system needs word data (definitions, phonetics, frequency) for a given English word
- **THEN** the system returns: word, phonetic (US), definitions (POS + Chinese translation), BNC/COCA frequency rank, and exam tags (CET4/6, IELTS, TOEFL, GRE)

#### Scenario: ECDICT data format
- **WHEN** ECDICT data is processed during build time
- **THEN** the system converts the SQLite database to indexed JSON files, partitioned by exam level and frequency bands for efficient loading

### Requirement: kajweb/dict word book integration
The system SHALL integrate kajweb/dict word books as structured vocabulary lists with rich per-word data.

#### Scenario: Import word book
- **WHEN** user selects a word book from kajweb/dict (e.g., "CET4", "IELTS")
- **THEN** the system imports words with: phonetic (US/UK), Chinese translations by POS, example sentences (en+cn), phrases, and synonyms

#### Scenario: Word book as preset course
- **WHEN** the application initializes for the first time
- **THEN** the system offers preset courses based on popular word books (CET4, CET6, IELTS core vocabulary)

### Requirement: Tatoeba sentence corpus integration
The system SHALL integrate Tatoeba English-Chinese sentence pairs as example sentence data.

#### Scenario: Get example sentences for a word
- **WHEN** the system needs example sentences for a specific English word
- **THEN** the system returns up to 3 English-Chinese sentence pairs from Tatoeba containing that word

#### Scenario: Tatoeba data preprocessing
- **WHEN** Tatoeba data is processed during build time
- **THEN** the system filters English-Chinese pairs, indexes by individual English words, and exports as word-to-sentences lookup files

### Requirement: Youdao TTS integration
The system SHALL integrate Youdao Dictionary's free TTS API for word pronunciation.

#### Scenario: Generate pronunciation URL
- **WHEN** the system needs to play a word's pronunciation
- **THEN** the system constructs the URL `https://dict.youdao.com/dictvoice?audio={word}&type=2` for American English pronunciation

### Requirement: Data source caching
The system SHALL cache imported data source content in IndexedDB to avoid re-downloading on subsequent visits.

#### Scenario: Cache imported word list
- **WHEN** user imports a word list from a data source
- **THEN** the system stores the imported data in IndexedDB with the source identifier for future reference

#### Scenario: Check for updates
- **WHEN** the application detects a new version of the data source bundle
- **THEN** the system prompts the user to update and re-import updated data
