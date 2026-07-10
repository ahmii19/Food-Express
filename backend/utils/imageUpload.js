const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const saveFile = (file) => {
  return new Promise((resolve, reject) => {
    try {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname) || '.jpg';
      const filename = file.fieldname + '-' + uniqueSuffix + ext;
      const filePath = path.join(uploadDir, filename);

      if (file.buffer) {
        fs.writeFileSync(filePath, file.buffer);
      } else if (file.path) {
        const oldPath = file.path;
        if (oldPath !== filePath) {
          fs.renameSync(oldPath, filePath);
        }
      }

      resolve({
        url: '/uploads/' + filename,
        filename: filename,
        filePath: filePath,
      });
    } catch (error) {
      reject(error);
    }
  });
};

const saveFiles = (files) => {
  const promises = [];
  if (Array.isArray(files)) {
    files.forEach((file) => {
      if (file) promises.push(saveFile(file));
    });
  } else if (files) {
    Object.keys(files).forEach((key) => {
      if (Array.isArray(files[key])) {
        files[key].forEach((file) => {
          if (file) promises.push(saveFile(file));
        });
      } else if (files[key]) {
        promises.push(saveFile(files[key]));
      }
    });
  }
  return Promise.all(promises);
};

const deleteFile = (filePath) => {
  return new Promise((resolve) => {
    if (!filePath) return resolve(false);
    const fullPath = filePath.startsWith('/')
      ? path.join(uploadDir, path.relative('/uploads', filePath))
      : path.join(uploadDir, path.basename(filePath));

    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      resolve(true);
    } else {
      resolve(false);
    }
  });
};

module.exports = { saveFile, saveFiles, deleteFile };
