/* ml.js · Mô hình TF-IDF + LR phía máy chủ (trọng số do ai/danh_gia.py xuất). */
'use strict';
module.exports = require('./public/ml-core')(require('./public/model_tfidf.json'), require('./public/teencode.json'));
