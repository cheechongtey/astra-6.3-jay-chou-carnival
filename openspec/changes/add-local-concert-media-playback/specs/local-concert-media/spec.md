# Local concert media

## Purpose

Let a spectator synchronize a private recording with the fixed 七里香 show and choose what appears on both stage displays.

## ADDED Requirements

### Requirement: Optional local recording
The simulator SHALL support one browser-local MP3, M4A (AAC) or MP4 (H.264/AAC) at a time and allow other browser-playable recordings on a best-effort basis without conversion.

#### Scenario: Open without media
- **WHEN** the spectator opens the simulator without a file
- **THEN** visual playback starts as before with the shared broadcast, existing controls and deterministic seeking

#### Scenario: Select or replace
- **WHEN** the spectator selects a valid recording
- **THEN** it takes over only after validation, aligned to the current show position with the previous play or pause state
- **AND** only the selected soundtrack can be heard

#### Scenario: Cancel or reject a replacement
- **WHEN** the picker is cancelled or the candidate cannot play
- **THEN** the current session remains intact and a rejected file produces a dismissible explanation

### Requirement: Private session lifecycle
The simulator SHALL never upload, persist or modify the recording or retain file references across reloads. It SHALL release discarded media and graphics resources.

#### Scenario: Remove a file
- **WHEN** the spectator removes media at 03:15
- **THEN** sound stops and visual-only playback keeps its position and play or pause state with the appropriate live or outro imagery

#### Scenario: Repeat and reload
- **WHEN** files are repeatedly replaced, rejected, removed and finally the page is reloaded
- **THEN** obsolete recordings cannot play or affect the show, resources do not accumulate and the fresh page has no selected file

### Requirement: Media time and transport
The show SHALL follow the active recording at normal speed with one second of media per show second, keeping deterministic cues and independent camera controls.

#### Scenario: Wait before the launch
- **WHEN** playback stalls at 04:20
- **THEN** the scene holds while Seat and Orbit remain usable and confetti launches only when playback reaches 04:23

#### Scenario: Pause and seek repeatedly
- **WHEN** the spectator pauses and seeks rapidly through 04:38 and back to 04:23
- **THEN** the latest settled position controls the recording, displays, lights, crowd, performers and confetti without stale images
- **AND** playback stays paused until Play while a seek made during playback resumes at its destination

#### Scenario: Hide the tab
- **WHEN** the tab is hidden and restored
- **THEN** media and visuals suspend together without catching up to wall time and resume only if previously playing and permitted

### Requirement: Fixed duration
The show SHALL retain its 395-second duration without stretching or looping the recording.

#### Scenario: Exhaust a short video
- **WHEN** a video ends at 03:00
- **THEN** the show continues silently with live screens until the nebula and holds at 06:35
- **AND** seeking beyond the file stays silent while seeking back inside restores synchronized media and the chosen source

#### Scenario: Finish an equal or longer recording
- **WHEN** show time reaches 06:35 with a 06:35 or 07:00 recording
- **THEN** media stops and the final scene holds until another action
- **AND** Replay restarts both from zero, including after a short recording

### Requirement: Shared screen selection
Both cabinets SHALL default to Video for a new video and Live for audio or visual-only playback. The text-free nebula SHALL override both from 04:38 through 06:35.

#### Scenario: Switch during playback
- **WHEN** the spectator switches between Live and Video before 04:38
- **THEN** both displays switch together without changing soundtrack, time, spectator view or onstage choreography

#### Scenario: Fit the recording
- **WHEN** a landscape or portrait frame appears on the two 14 × 15 m cabinets
- **THEN** both show the complete sharp image at its original proportions over a blurred fill from the same frame
- **AND** LED detail, glow, spill and reflections follow the displayed imagery and graphics settings

#### Scenario: Cross the outro boundary
- **WHEN** playback reaches 04:38 with video selected
- **THEN** both displays show only the nebula while remaining audio continues
- **AND** seeking back to 04:37 restores the selected source if available, with no simulator-added lyrics or credits anywhere

### Requirement: Audio preferences
The spectator SHALL have 0–100% volume and independent mute controls, initially 70% and unmuted, with only these media preferences saved locally.

#### Scenario: Restore sound
- **WHEN** the spectator sets 42%, mutes, refreshes and selects another recording
- **THEN** the new recording remains muted until unmuted at 42% and neither action changes show time

### Requirement: Recoverable playback errors
The simulator SHALL distinguish a denied play request from a failed recording and provide dismissible guidance.

#### Scenario: Browser requires interaction
- **WHEN** the browser blocks playback
- **THEN** the show holds with the file selected and offers Play to retry from the same position

#### Scenario: Active decoding fails
- **WHEN** a playing recording fails at 03:15 or 05:00
- **THEN** silent visual playback continues from that position with Live or nebula respectively and a dismissible error

### Requirement: Desktop performance
The simulator SHALL target 60 FPS at 1920 × 1080, DPR 1, High on accelerated desktop Chrome on Apple M4 Pro, with all effects, crowd, phones and lit wands enabled.

#### Scenario: Compare playback modes
- **WHEN** visual-only, audio with Live, 1080p30 video with Live and 1080p30 video with Video each run in Seat 1×, Seat 3× and moving Orbit across live coverage and the confetti-to-nebula transition
- **THEN** each measured run averages at least 58 FPS with a 1% low of at least 50 FPS
- **AND** the active shared feed targets 30 FPS with actual updates and video drops reported separately
