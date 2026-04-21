export const fileTypeConfigurations = {
  image: {
    destination: "uploads/images/",
    allowedFileTypes: [
      "png",
    ],
    fileSizeLimit: 5 * 1024 * 1024, // 5MB
  },
  document: {
    destination: "uploads/documents/",
    allowedFileTypes: ["pdf"],
    fileSizeLimit: 20 * 1024 * 1024, // 20MB
  },
  contract: {
    destination: "uploads/contract/",
    allowedFileTypes: ["doc", "docx"],
    fileSizeLimit: 20 * 1024 * 1024, // 20MB
  },
  files: {
    destination: "uploads/documents/",
    allowedFileTypes: [
      // Documents
      "pdf",

      // Images
      "jpg",
      "jpeg",
      "png",
      "gif",


      // Videos
      "mp4",
      "avi",
      "mov",
      "mkv",

      // ✅ All major audio formats (worldwide)
      "mp3",
      "wav",
      "ogg",
      "m4a",
      "aac",
      "flac",
      "wma",
      "aiff",
      "alac",
      "amr",
      "opus",
      "mid",
      "midi",
      "ra",
      "rm",
      "caf",
      "aif",
      "aifc",
      "webm",
    ],

    fileSizeLimit: 100 * 1024 * 1024, // 100MB
  },
  audio: {
    destination: "uploads/audio/",
    allowedFileTypes: [
      "mp3",
      "wav",
      "ogg",
      "m4a",
      "aac",
      "flac",
      "wma",
      "aiff",
      "alac",
      "webm",
    ],
    fileSizeLimit: 100 * 1024 * 1024, // 100MB
  },
  video: {
    destination: "uploads/videos/",
    allowedFileTypes: ["mp4", "avi", "mov", "mkv"],
    fileSizeLimit: 100 * 1024 * 1024, // 100MB
  },
};