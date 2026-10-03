const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin/Homepage.jsx', 'utf8');

// 1. Add import for VideoUploadInput
content = content.replace(
  "import ImageUploadInput from '../../components/admin/ImageUploadInput';",
  "import ImageUploadInput from '../../components/admin/ImageUploadInput';\nimport VideoUploadInput from '../../components/admin/VideoUploadInput';"
);

// 2. Change field type in sectionsList
content = content.replace(
  "{ name: 'videoUrl', label: 'Video URL (.mp4 or YouTube link)', type: 'text' }",
  "{ name: 'videoUrl', label: 'Video Upload (.mp4 or YouTube link)', type: 'video' }"
);

// 3. Render VideoUploadInput when type is video
content = content.replace(
  `                        {f.type === 'image' ? (
                          <ImageUploadInput`,
  `                        {f.type === 'video' ? (
                          <VideoUploadInput
                            value={blockState[f.name] || ''}
                            onChange={(val) => handleFieldChange(sec.key, f.name, val)}
                          />
                        ) : f.type === 'image' ? (
                          <ImageUploadInput`
);

fs.writeFileSync('src/pages/Admin/Homepage.jsx', content);
