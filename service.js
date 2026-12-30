var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = function(cb, mod) {
  return function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
};

// node_modules/qrcode-generator/qrcode.js
var require_qrcode = __commonJS({
  "node_modules/qrcode-generator/qrcode.js"(exports2, module2) {
    var qrcode2 = (function() {
      var qrcode3 = function(typeNumber, errorCorrectionLevel) {
        var PAD0 = 236;
        var PAD1 = 17;
        var _typeNumber = typeNumber;
        var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
        var _modules = null;
        var _moduleCount = 0;
        var _dataCache = null;
        var _dataList = [];
        var _this = {};
        var makeImpl = function(test, maskPattern) {
          _moduleCount = _typeNumber * 4 + 17;
          _modules = (function(moduleCount) {
            var modules = new Array(moduleCount);
            for (var row = 0; row < moduleCount; row += 1) {
              modules[row] = new Array(moduleCount);
              for (var col = 0; col < moduleCount; col += 1) {
                modules[row][col] = null;
              }
            }
            return modules;
          })(_moduleCount);
          setupPositionProbePattern(0, 0);
          setupPositionProbePattern(_moduleCount - 7, 0);
          setupPositionProbePattern(0, _moduleCount - 7);
          setupPositionAdjustPattern();
          setupTimingPattern();
          setupTypeInfo(test, maskPattern);
          if (_typeNumber >= 7) {
            setupTypeNumber(test);
          }
          if (_dataCache == null) {
            _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
          }
          mapData(_dataCache, maskPattern);
        };
        var setupPositionProbePattern = function(row, col) {
          for (var r = -1; r <= 7; r += 1) {
            if (row + r <= -1 || _moduleCount <= row + r) continue;
            for (var c = -1; c <= 7; c += 1) {
              if (col + c <= -1 || _moduleCount <= col + c) continue;
              if (0 <= r && r <= 6 && (c == 0 || c == 6) || 0 <= c && c <= 6 && (r == 0 || r == 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        };
        var getBestMaskPattern = function() {
          var minLostPoint = 0;
          var pattern = 0;
          for (var i = 0; i < 8; i += 1) {
            makeImpl(true, i);
            var lostPoint = QRUtil.getLostPoint(_this);
            if (i == 0 || minLostPoint > lostPoint) {
              minLostPoint = lostPoint;
              pattern = i;
            }
          }
          return pattern;
        };
        var setupTimingPattern = function() {
          for (var r = 8; r < _moduleCount - 8; r += 1) {
            if (_modules[r][6] != null) {
              continue;
            }
            _modules[r][6] = r % 2 == 0;
          }
          for (var c = 8; c < _moduleCount - 8; c += 1) {
            if (_modules[6][c] != null) {
              continue;
            }
            _modules[6][c] = c % 2 == 0;
          }
        };
        var setupPositionAdjustPattern = function() {
          var pos2 = QRUtil.getPatternPosition(_typeNumber);
          for (var i = 0; i < pos2.length; i += 1) {
            for (var j = 0; j < pos2.length; j += 1) {
              var row = pos2[i];
              var col = pos2[j];
              if (_modules[row][col] != null) {
                continue;
              }
              for (var r = -2; r <= 2; r += 1) {
                for (var c = -2; c <= 2; c += 1) {
                  if (r == -2 || r == 2 || c == -2 || c == 2 || r == 0 && c == 0) {
                    _modules[row + r][col + c] = true;
                  } else {
                    _modules[row + r][col + c] = false;
                  }
                }
              }
            }
          }
        };
        var setupTypeNumber = function(test) {
          var bits = QRUtil.getBCHTypeNumber(_typeNumber);
          for (var i = 0; i < 18; i += 1) {
            var mod = !test && (bits >> i & 1) == 1;
            _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
          }
          for (var i = 0; i < 18; i += 1) {
            var mod = !test && (bits >> i & 1) == 1;
            _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
          }
        };
        var setupTypeInfo = function(test, maskPattern) {
          var data = _errorCorrectionLevel << 3 | maskPattern;
          var bits = QRUtil.getBCHTypeInfo(data);
          for (var i = 0; i < 15; i += 1) {
            var mod = !test && (bits >> i & 1) == 1;
            if (i < 6) {
              _modules[i][8] = mod;
            } else if (i < 8) {
              _modules[i + 1][8] = mod;
            } else {
              _modules[_moduleCount - 15 + i][8] = mod;
            }
          }
          for (var i = 0; i < 15; i += 1) {
            var mod = !test && (bits >> i & 1) == 1;
            if (i < 8) {
              _modules[8][_moduleCount - i - 1] = mod;
            } else if (i < 9) {
              _modules[8][15 - i - 1 + 1] = mod;
            } else {
              _modules[8][15 - i - 1] = mod;
            }
          }
          _modules[_moduleCount - 8][8] = !test;
        };
        var mapData = function(data, maskPattern) {
          var inc = -1;
          var row = _moduleCount - 1;
          var bitIndex = 7;
          var byteIndex = 0;
          var maskFunc = QRUtil.getMaskFunction(maskPattern);
          for (var col = _moduleCount - 1; col > 0; col -= 2) {
            if (col == 6) col -= 1;
            while (true) {
              for (var c = 0; c < 2; c += 1) {
                if (_modules[row][col - c] == null) {
                  var dark = false;
                  if (byteIndex < data.length) {
                    dark = (data[byteIndex] >>> bitIndex & 1) == 1;
                  }
                  var mask = maskFunc(row, col - c);
                  if (mask) {
                    dark = !dark;
                  }
                  _modules[row][col - c] = dark;
                  bitIndex -= 1;
                  if (bitIndex == -1) {
                    byteIndex += 1;
                    bitIndex = 7;
                  }
                }
              }
              row += inc;
              if (row < 0 || _moduleCount <= row) {
                row -= inc;
                inc = -inc;
                break;
              }
            }
          }
        };
        var createBytes = function(buffer, rsBlocks) {
          var offset = 0;
          var maxDcCount = 0;
          var maxEcCount = 0;
          var dcdata = new Array(rsBlocks.length);
          var ecdata = new Array(rsBlocks.length);
          for (var r = 0; r < rsBlocks.length; r += 1) {
            var dcCount = rsBlocks[r].dataCount;
            var ecCount = rsBlocks[r].totalCount - dcCount;
            maxDcCount = Math.max(maxDcCount, dcCount);
            maxEcCount = Math.max(maxEcCount, ecCount);
            dcdata[r] = new Array(dcCount);
            for (var i = 0; i < dcdata[r].length; i += 1) {
              dcdata[r][i] = 255 & buffer.getBuffer()[i + offset];
            }
            offset += dcCount;
            var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
            var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);
            var modPoly = rawPoly.mod(rsPoly);
            ecdata[r] = new Array(rsPoly.getLength() - 1);
            for (var i = 0; i < ecdata[r].length; i += 1) {
              var modIndex = i + modPoly.getLength() - ecdata[r].length;
              ecdata[r][i] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
            }
          }
          var totalCodeCount = 0;
          for (var i = 0; i < rsBlocks.length; i += 1) {
            totalCodeCount += rsBlocks[i].totalCount;
          }
          var data = new Array(totalCodeCount);
          var index = 0;
          for (var i = 0; i < maxDcCount; i += 1) {
            for (var r = 0; r < rsBlocks.length; r += 1) {
              if (i < dcdata[r].length) {
                data[index] = dcdata[r][i];
                index += 1;
              }
            }
          }
          for (var i = 0; i < maxEcCount; i += 1) {
            for (var r = 0; r < rsBlocks.length; r += 1) {
              if (i < ecdata[r].length) {
                data[index] = ecdata[r][i];
                index += 1;
              }
            }
          }
          return data;
        };
        var createData = function(typeNumber2, errorCorrectionLevel2, dataList) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, errorCorrectionLevel2);
          var buffer = qrBitBuffer();
          for (var i = 0; i < dataList.length; i += 1) {
            var data = dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
            data.write(buffer);
          }
          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i += 1) {
            totalDataCount += rsBlocks[i].dataCount;
          }
          if (buffer.getLengthInBits() > totalDataCount * 8) {
            throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
          }
          if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
            buffer.put(0, 4);
          }
          while (buffer.getLengthInBits() % 8 != 0) {
            buffer.putBit(false);
          }
          while (true) {
            if (buffer.getLengthInBits() >= totalDataCount * 8) {
              break;
            }
            buffer.put(PAD0, 8);
            if (buffer.getLengthInBits() >= totalDataCount * 8) {
              break;
            }
            buffer.put(PAD1, 8);
          }
          return createBytes(buffer, rsBlocks);
        };
        _this.addData = function(data, mode) {
          mode = mode || "Byte";
          var newData = null;
          switch (mode) {
            case "Numeric":
              newData = qrNumber(data);
              break;
            case "Alphanumeric":
              newData = qrAlphaNum(data);
              break;
            case "Byte":
              newData = qr8BitByte(data);
              break;
            case "Kanji":
              newData = qrKanji(data);
              break;
            default:
              throw "mode:" + mode;
          }
          _dataList.push(newData);
          _dataCache = null;
        };
        _this.isDark = function(row, col) {
          if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
            throw row + "," + col;
          }
          return _modules[row][col];
        };
        _this.getModuleCount = function() {
          return _moduleCount;
        };
        _this.make = function() {
          if (_typeNumber < 1) {
            var typeNumber2 = 1;
            for (; typeNumber2 < 40; typeNumber2++) {
              var rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, _errorCorrectionLevel);
              var buffer = qrBitBuffer();
              for (var i = 0; i < _dataList.length; i++) {
                var data = _dataList[i];
                buffer.put(data.getMode(), 4);
                buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
                data.write(buffer);
              }
              var totalDataCount = 0;
              for (var i = 0; i < rsBlocks.length; i++) {
                totalDataCount += rsBlocks[i].dataCount;
              }
              if (buffer.getLengthInBits() <= totalDataCount * 8) {
                break;
              }
            }
            _typeNumber = typeNumber2;
          }
          makeImpl(false, getBestMaskPattern());
        };
        _this.createTableTag = function(cellSize, margin) {
          cellSize = cellSize || 2;
          margin = typeof margin == "undefined" ? cellSize * 4 : margin;
          var qrHtml = "";
          qrHtml += '<table style="';
          qrHtml += " border-width: 0px; border-style: none;";
          qrHtml += " border-collapse: collapse;";
          qrHtml += " padding: 0px; margin: " + margin + "px;";
          qrHtml += '">';
          qrHtml += "<tbody>";
          for (var r = 0; r < _this.getModuleCount(); r += 1) {
            qrHtml += "<tr>";
            for (var c = 0; c < _this.getModuleCount(); c += 1) {
              qrHtml += '<td style="';
              qrHtml += " border-width: 0px; border-style: none;";
              qrHtml += " border-collapse: collapse;";
              qrHtml += " padding: 0px; margin: 0px;";
              qrHtml += " width: " + cellSize + "px;";
              qrHtml += " height: " + cellSize + "px;";
              qrHtml += " background-color: ";
              qrHtml += _this.isDark(r, c) ? "#000000" : "#ffffff";
              qrHtml += ";";
              qrHtml += '"/>';
            }
            qrHtml += "</tr>";
          }
          qrHtml += "</tbody>";
          qrHtml += "</table>";
          return qrHtml;
        };
        _this.createSvgTag = function(cellSize, margin, alt, title) {
          var opts = {};
          if (typeof arguments[0] == "object") {
            opts = arguments[0];
            cellSize = opts.cellSize;
            margin = opts.margin;
            alt = opts.alt;
            title = opts.title;
          }
          cellSize = cellSize || 2;
          margin = typeof margin == "undefined" ? cellSize * 4 : margin;
          alt = typeof alt === "string" ? { text: alt } : alt || {};
          alt.text = alt.text || null;
          alt.id = alt.text ? alt.id || "qrcode-description" : null;
          title = typeof title === "string" ? { text: title } : title || {};
          title.text = title.text || null;
          title.id = title.text ? title.id || "qrcode-title" : null;
          var size = _this.getModuleCount() * cellSize + margin * 2;
          var c, mc, r, mr, qrSvg = "", rect;
          rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
          qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
          qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : "";
          qrSvg += ' viewBox="0 0 ' + size + " " + size + '" ';
          qrSvg += ' preserveAspectRatio="xMinYMin meet"';
          qrSvg += title.text || alt.text ? ' role="img" aria-labelledby="' + escapeXml([title.id, alt.id].join(" ").trim()) + '"' : "";
          qrSvg += ">";
          qrSvg += title.text ? '<title id="' + escapeXml(title.id) + '">' + escapeXml(title.text) + "</title>" : "";
          qrSvg += alt.text ? '<description id="' + escapeXml(alt.id) + '">' + escapeXml(alt.text) + "</description>" : "";
          qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
          qrSvg += '<path d="';
          for (r = 0; r < _this.getModuleCount(); r += 1) {
            mr = r * cellSize + margin;
            for (c = 0; c < _this.getModuleCount(); c += 1) {
              if (_this.isDark(r, c)) {
                mc = c * cellSize + margin;
                qrSvg += "M" + mc + "," + mr + rect;
              }
            }
          }
          qrSvg += '" stroke="transparent" fill="black"/>';
          qrSvg += "</svg>";
          return qrSvg;
        };
        _this.createDataURL = function(cellSize, margin) {
          cellSize = cellSize || 2;
          margin = typeof margin == "undefined" ? cellSize * 4 : margin;
          var size = _this.getModuleCount() * cellSize + margin * 2;
          var min = margin;
          var max = size - margin;
          return createDataURL(size, size, function(x, y) {
            if (min <= x && x < max && min <= y && y < max) {
              var c = Math.floor((x - min) / cellSize);
              var r = Math.floor((y - min) / cellSize);
              return _this.isDark(r, c) ? 0 : 1;
            } else {
              return 1;
            }
          });
        };
        _this.createImgTag = function(cellSize, margin, alt) {
          cellSize = cellSize || 2;
          margin = typeof margin == "undefined" ? cellSize * 4 : margin;
          var size = _this.getModuleCount() * cellSize + margin * 2;
          var img = "";
          img += "<img";
          img += ' src="';
          img += _this.createDataURL(cellSize, margin);
          img += '"';
          img += ' width="';
          img += size;
          img += '"';
          img += ' height="';
          img += size;
          img += '"';
          if (alt) {
            img += ' alt="';
            img += escapeXml(alt);
            img += '"';
          }
          img += "/>";
          return img;
        };
        var escapeXml = function(s) {
          var escaped = "";
          for (var i = 0; i < s.length; i += 1) {
            var c = s.charAt(i);
            switch (c) {
              case "<":
                escaped += "&lt;";
                break;
              case ">":
                escaped += "&gt;";
                break;
              case "&":
                escaped += "&amp;";
                break;
              case '"':
                escaped += "&quot;";
                break;
              default:
                escaped += c;
                break;
            }
          }
          return escaped;
        };
        var _createHalfASCII = function(margin) {
          var cellSize = 1;
          margin = typeof margin == "undefined" ? cellSize * 2 : margin;
          var size = _this.getModuleCount() * cellSize + margin * 2;
          var min = margin;
          var max = size - margin;
          var y, x, r1, r2, p;
          var blocks = {
            "\u2588\u2588": "\u2588",
            "\u2588 ": "\u2580",
            " \u2588": "\u2584",
            "  ": " "
          };
          var blocksLastLineNoMargin = {
            "\u2588\u2588": "\u2580",
            "\u2588 ": "\u2580",
            " \u2588": " ",
            "  ": " "
          };
          var ascii = "";
          for (y = 0; y < size; y += 2) {
            r1 = Math.floor((y - min) / cellSize);
            r2 = Math.floor((y + 1 - min) / cellSize);
            for (x = 0; x < size; x += 1) {
              p = "\u2588";
              if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
                p = " ";
              }
              if (min <= x && x < max && min <= y + 1 && y + 1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
                p += " ";
              } else {
                p += "\u2588";
              }
              ascii += margin < 1 && y + 1 >= max ? blocksLastLineNoMargin[p] : blocks[p];
            }
            ascii += "\n";
          }
          if (size % 2 && margin > 0) {
            return ascii.substring(0, ascii.length - size - 1) + Array(size + 1).join("\u2580");
          }
          return ascii.substring(0, ascii.length - 1);
        };
        _this.createASCII = function(cellSize, margin) {
          cellSize = cellSize || 1;
          if (cellSize < 2) {
            return _createHalfASCII(margin);
          }
          cellSize -= 1;
          margin = typeof margin == "undefined" ? cellSize * 2 : margin;
          var size = _this.getModuleCount() * cellSize + margin * 2;
          var min = margin;
          var max = size - margin;
          var y, x, r, p;
          var white = Array(cellSize + 1).join("\u2588\u2588");
          var black = Array(cellSize + 1).join("  ");
          var ascii = "";
          var line = "";
          for (y = 0; y < size; y += 1) {
            r = Math.floor((y - min) / cellSize);
            line = "";
            for (x = 0; x < size; x += 1) {
              p = 1;
              if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
                p = 0;
              }
              line += p ? white : black;
            }
            for (r = 0; r < cellSize; r += 1) {
              ascii += line + "\n";
            }
          }
          return ascii.substring(0, ascii.length - 1);
        };
        _this.renderTo2dContext = function(context, cellSize) {
          cellSize = cellSize || 2;
          var length = _this.getModuleCount();
          for (var row = 0; row < length; row++) {
            for (var col = 0; col < length; col++) {
              context.fillStyle = _this.isDark(row, col) ? "black" : "white";
              context.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
            }
          }
        };
        return _this;
      };
      qrcode3.stringToBytesFuncs = {
        "default": function(s) {
          var bytes = [];
          for (var i = 0; i < s.length; i += 1) {
            var c = s.charCodeAt(i);
            bytes.push(c & 255);
          }
          return bytes;
        }
      };
      qrcode3.stringToBytes = qrcode3.stringToBytesFuncs["default"];
      qrcode3.createStringToBytes = function(unicodeData, numChars) {
        var unicodeMap = (function() {
          var bin = base64DecodeInputStream(unicodeData);
          var read = function() {
            var b = bin.read();
            if (b == -1) throw "eof";
            return b;
          };
          var count = 0;
          var unicodeMap2 = {};
          while (true) {
            var b0 = bin.read();
            if (b0 == -1) break;
            var b1 = read();
            var b2 = read();
            var b3 = read();
            var k = String.fromCharCode(b0 << 8 | b1);
            var v = b2 << 8 | b3;
            unicodeMap2[k] = v;
            count += 1;
          }
          if (count != numChars) {
            throw count + " != " + numChars;
          }
          return unicodeMap2;
        })();
        var unknownChar = "?".charCodeAt(0);
        return function(s) {
          var bytes = [];
          for (var i = 0; i < s.length; i += 1) {
            var c = s.charCodeAt(i);
            if (c < 128) {
              bytes.push(c);
            } else {
              var b = unicodeMap[s.charAt(i)];
              if (typeof b == "number") {
                if ((b & 255) == b) {
                  bytes.push(b);
                } else {
                  bytes.push(b >>> 8);
                  bytes.push(b & 255);
                }
              } else {
                bytes.push(unknownChar);
              }
            }
          }
          return bytes;
        };
      };
      var QRMode = {
        MODE_NUMBER: 1 << 0,
        MODE_ALPHA_NUM: 1 << 1,
        MODE_8BIT_BYTE: 1 << 2,
        MODE_KANJI: 1 << 3
      };
      var QRErrorCorrectionLevel = {
        L: 1,
        M: 0,
        Q: 3,
        H: 2
      };
      var QRMaskPattern = {
        PATTERN000: 0,
        PATTERN001: 1,
        PATTERN010: 2,
        PATTERN011: 3,
        PATTERN100: 4,
        PATTERN101: 5,
        PATTERN110: 6,
        PATTERN111: 7
      };
      var QRUtil = (function() {
        var PATTERN_POSITION_TABLE = [
          [],
          [6, 18],
          [6, 22],
          [6, 26],
          [6, 30],
          [6, 34],
          [6, 22, 38],
          [6, 24, 42],
          [6, 26, 46],
          [6, 28, 50],
          [6, 30, 54],
          [6, 32, 58],
          [6, 34, 62],
          [6, 26, 46, 66],
          [6, 26, 48, 70],
          [6, 26, 50, 74],
          [6, 30, 54, 78],
          [6, 30, 56, 82],
          [6, 30, 58, 86],
          [6, 34, 62, 90],
          [6, 28, 50, 72, 94],
          [6, 26, 50, 74, 98],
          [6, 30, 54, 78, 102],
          [6, 28, 54, 80, 106],
          [6, 32, 58, 84, 110],
          [6, 30, 58, 86, 114],
          [6, 34, 62, 90, 118],
          [6, 26, 50, 74, 98, 122],
          [6, 30, 54, 78, 102, 126],
          [6, 26, 52, 78, 104, 130],
          [6, 30, 56, 82, 108, 134],
          [6, 34, 60, 86, 112, 138],
          [6, 30, 58, 86, 114, 142],
          [6, 34, 62, 90, 118, 146],
          [6, 30, 54, 78, 102, 126, 150],
          [6, 24, 50, 76, 102, 128, 154],
          [6, 28, 54, 80, 106, 132, 158],
          [6, 32, 58, 84, 110, 136, 162],
          [6, 26, 54, 82, 110, 138, 166],
          [6, 30, 58, 86, 114, 142, 170]
        ];
        var G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
        var G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
        var G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
        var _this = {};
        var getBCHDigit = function(data) {
          var digit = 0;
          while (data != 0) {
            digit += 1;
            data >>>= 1;
          }
          return digit;
        };
        _this.getBCHTypeInfo = function(data) {
          var d = data << 10;
          while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
            d ^= G15 << getBCHDigit(d) - getBCHDigit(G15);
          }
          return (data << 10 | d) ^ G15_MASK;
        };
        _this.getBCHTypeNumber = function(data) {
          var d = data << 12;
          while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
            d ^= G18 << getBCHDigit(d) - getBCHDigit(G18);
          }
          return data << 12 | d;
        };
        _this.getPatternPosition = function(typeNumber) {
          return PATTERN_POSITION_TABLE[typeNumber - 1];
        };
        _this.getMaskFunction = function(maskPattern) {
          switch (maskPattern) {
            case QRMaskPattern.PATTERN000:
              return function(i, j) {
                return (i + j) % 2 == 0;
              };
            case QRMaskPattern.PATTERN001:
              return function(i, j) {
                return i % 2 == 0;
              };
            case QRMaskPattern.PATTERN010:
              return function(i, j) {
                return j % 3 == 0;
              };
            case QRMaskPattern.PATTERN011:
              return function(i, j) {
                return (i + j) % 3 == 0;
              };
            case QRMaskPattern.PATTERN100:
              return function(i, j) {
                return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 == 0;
              };
            case QRMaskPattern.PATTERN101:
              return function(i, j) {
                return i * j % 2 + i * j % 3 == 0;
              };
            case QRMaskPattern.PATTERN110:
              return function(i, j) {
                return (i * j % 2 + i * j % 3) % 2 == 0;
              };
            case QRMaskPattern.PATTERN111:
              return function(i, j) {
                return (i * j % 3 + (i + j) % 2) % 2 == 0;
              };
            default:
              throw "bad maskPattern:" + maskPattern;
          }
        };
        _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
          var a = qrPolynomial([1], 0);
          for (var i = 0; i < errorCorrectLength; i += 1) {
            a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0));
          }
          return a;
        };
        _this.getLengthInBits = function(mode, type) {
          if (1 <= type && type < 10) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 10;
              case QRMode.MODE_ALPHA_NUM:
                return 9;
              case QRMode.MODE_8BIT_BYTE:
                return 8;
              case QRMode.MODE_KANJI:
                return 8;
              default:
                throw "mode:" + mode;
            }
          } else if (type < 27) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 12;
              case QRMode.MODE_ALPHA_NUM:
                return 11;
              case QRMode.MODE_8BIT_BYTE:
                return 16;
              case QRMode.MODE_KANJI:
                return 10;
              default:
                throw "mode:" + mode;
            }
          } else if (type < 41) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 14;
              case QRMode.MODE_ALPHA_NUM:
                return 13;
              case QRMode.MODE_8BIT_BYTE:
                return 16;
              case QRMode.MODE_KANJI:
                return 12;
              default:
                throw "mode:" + mode;
            }
          } else {
            throw "type:" + type;
          }
        };
        _this.getLostPoint = function(qrcode4) {
          var moduleCount = qrcode4.getModuleCount();
          var lostPoint = 0;
          for (var row = 0; row < moduleCount; row += 1) {
            for (var col = 0; col < moduleCount; col += 1) {
              var sameCount = 0;
              var dark = qrcode4.isDark(row, col);
              for (var r = -1; r <= 1; r += 1) {
                if (row + r < 0 || moduleCount <= row + r) {
                  continue;
                }
                for (var c = -1; c <= 1; c += 1) {
                  if (col + c < 0 || moduleCount <= col + c) {
                    continue;
                  }
                  if (r == 0 && c == 0) {
                    continue;
                  }
                  if (dark == qrcode4.isDark(row + r, col + c)) {
                    sameCount += 1;
                  }
                }
              }
              if (sameCount > 5) {
                lostPoint += 3 + sameCount - 5;
              }
            }
          }
          ;
          for (var row = 0; row < moduleCount - 1; row += 1) {
            for (var col = 0; col < moduleCount - 1; col += 1) {
              var count = 0;
              if (qrcode4.isDark(row, col)) count += 1;
              if (qrcode4.isDark(row + 1, col)) count += 1;
              if (qrcode4.isDark(row, col + 1)) count += 1;
              if (qrcode4.isDark(row + 1, col + 1)) count += 1;
              if (count == 0 || count == 4) {
                lostPoint += 3;
              }
            }
          }
          for (var row = 0; row < moduleCount; row += 1) {
            for (var col = 0; col < moduleCount - 6; col += 1) {
              if (qrcode4.isDark(row, col) && !qrcode4.isDark(row, col + 1) && qrcode4.isDark(row, col + 2) && qrcode4.isDark(row, col + 3) && qrcode4.isDark(row, col + 4) && !qrcode4.isDark(row, col + 5) && qrcode4.isDark(row, col + 6)) {
                lostPoint += 40;
              }
            }
          }
          for (var col = 0; col < moduleCount; col += 1) {
            for (var row = 0; row < moduleCount - 6; row += 1) {
              if (qrcode4.isDark(row, col) && !qrcode4.isDark(row + 1, col) && qrcode4.isDark(row + 2, col) && qrcode4.isDark(row + 3, col) && qrcode4.isDark(row + 4, col) && !qrcode4.isDark(row + 5, col) && qrcode4.isDark(row + 6, col)) {
                lostPoint += 40;
              }
            }
          }
          var darkCount = 0;
          for (var col = 0; col < moduleCount; col += 1) {
            for (var row = 0; row < moduleCount; row += 1) {
              if (qrcode4.isDark(row, col)) {
                darkCount += 1;
              }
            }
          }
          var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
          lostPoint += ratio * 10;
          return lostPoint;
        };
        return _this;
      })();
      var QRMath = (function() {
        var EXP_TABLE = new Array(256);
        var LOG_TABLE = new Array(256);
        for (var i = 0; i < 8; i += 1) {
          EXP_TABLE[i] = 1 << i;
        }
        for (var i = 8; i < 256; i += 1) {
          EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
        }
        for (var i = 0; i < 255; i += 1) {
          LOG_TABLE[EXP_TABLE[i]] = i;
        }
        var _this = {};
        _this.glog = function(n) {
          if (n < 1) {
            throw "glog(" + n + ")";
          }
          return LOG_TABLE[n];
        };
        _this.gexp = function(n) {
          while (n < 0) {
            n += 255;
          }
          while (n >= 256) {
            n -= 255;
          }
          return EXP_TABLE[n];
        };
        return _this;
      })();
      function qrPolynomial(num2, shift) {
        if (typeof num2.length == "undefined") {
          throw num2.length + "/" + shift;
        }
        var _num = (function() {
          var offset = 0;
          while (offset < num2.length && num2[offset] == 0) {
            offset += 1;
          }
          var _num2 = new Array(num2.length - offset + shift);
          for (var i = 0; i < num2.length - offset; i += 1) {
            _num2[i] = num2[i + offset];
          }
          return _num2;
        })();
        var _this = {};
        _this.getAt = function(index) {
          return _num[index];
        };
        _this.getLength = function() {
          return _num.length;
        };
        _this.multiply = function(e) {
          var num3 = new Array(_this.getLength() + e.getLength() - 1);
          for (var i = 0; i < _this.getLength(); i += 1) {
            for (var j = 0; j < e.getLength(); j += 1) {
              num3[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i)) + QRMath.glog(e.getAt(j)));
            }
          }
          return qrPolynomial(num3, 0);
        };
        _this.mod = function(e) {
          if (_this.getLength() - e.getLength() < 0) {
            return _this;
          }
          var ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e.getAt(0));
          var num3 = new Array(_this.getLength());
          for (var i = 0; i < _this.getLength(); i += 1) {
            num3[i] = _this.getAt(i);
          }
          for (var i = 0; i < e.getLength(); i += 1) {
            num3[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i)) + ratio);
          }
          return qrPolynomial(num3, 0).mod(e);
        };
        return _this;
      }
      ;
      var QRRSBlock = (function() {
        var RS_BLOCK_TABLE = [
          // L
          // M
          // Q
          // H
          // 1
          [1, 26, 19],
          [1, 26, 16],
          [1, 26, 13],
          [1, 26, 9],
          // 2
          [1, 44, 34],
          [1, 44, 28],
          [1, 44, 22],
          [1, 44, 16],
          // 3
          [1, 70, 55],
          [1, 70, 44],
          [2, 35, 17],
          [2, 35, 13],
          // 4
          [1, 100, 80],
          [2, 50, 32],
          [2, 50, 24],
          [4, 25, 9],
          // 5
          [1, 134, 108],
          [2, 67, 43],
          [2, 33, 15, 2, 34, 16],
          [2, 33, 11, 2, 34, 12],
          // 6
          [2, 86, 68],
          [4, 43, 27],
          [4, 43, 19],
          [4, 43, 15],
          // 7
          [2, 98, 78],
          [4, 49, 31],
          [2, 32, 14, 4, 33, 15],
          [4, 39, 13, 1, 40, 14],
          // 8
          [2, 121, 97],
          [2, 60, 38, 2, 61, 39],
          [4, 40, 18, 2, 41, 19],
          [4, 40, 14, 2, 41, 15],
          // 9
          [2, 146, 116],
          [3, 58, 36, 2, 59, 37],
          [4, 36, 16, 4, 37, 17],
          [4, 36, 12, 4, 37, 13],
          // 10
          [2, 86, 68, 2, 87, 69],
          [4, 69, 43, 1, 70, 44],
          [6, 43, 19, 2, 44, 20],
          [6, 43, 15, 2, 44, 16],
          // 11
          [4, 101, 81],
          [1, 80, 50, 4, 81, 51],
          [4, 50, 22, 4, 51, 23],
          [3, 36, 12, 8, 37, 13],
          // 12
          [2, 116, 92, 2, 117, 93],
          [6, 58, 36, 2, 59, 37],
          [4, 46, 20, 6, 47, 21],
          [7, 42, 14, 4, 43, 15],
          // 13
          [4, 133, 107],
          [8, 59, 37, 1, 60, 38],
          [8, 44, 20, 4, 45, 21],
          [12, 33, 11, 4, 34, 12],
          // 14
          [3, 145, 115, 1, 146, 116],
          [4, 64, 40, 5, 65, 41],
          [11, 36, 16, 5, 37, 17],
          [11, 36, 12, 5, 37, 13],
          // 15
          [5, 109, 87, 1, 110, 88],
          [5, 65, 41, 5, 66, 42],
          [5, 54, 24, 7, 55, 25],
          [11, 36, 12, 7, 37, 13],
          // 16
          [5, 122, 98, 1, 123, 99],
          [7, 73, 45, 3, 74, 46],
          [15, 43, 19, 2, 44, 20],
          [3, 45, 15, 13, 46, 16],
          // 17
          [1, 135, 107, 5, 136, 108],
          [10, 74, 46, 1, 75, 47],
          [1, 50, 22, 15, 51, 23],
          [2, 42, 14, 17, 43, 15],
          // 18
          [5, 150, 120, 1, 151, 121],
          [9, 69, 43, 4, 70, 44],
          [17, 50, 22, 1, 51, 23],
          [2, 42, 14, 19, 43, 15],
          // 19
          [3, 141, 113, 4, 142, 114],
          [3, 70, 44, 11, 71, 45],
          [17, 47, 21, 4, 48, 22],
          [9, 39, 13, 16, 40, 14],
          // 20
          [3, 135, 107, 5, 136, 108],
          [3, 67, 41, 13, 68, 42],
          [15, 54, 24, 5, 55, 25],
          [15, 43, 15, 10, 44, 16],
          // 21
          [4, 144, 116, 4, 145, 117],
          [17, 68, 42],
          [17, 50, 22, 6, 51, 23],
          [19, 46, 16, 6, 47, 17],
          // 22
          [2, 139, 111, 7, 140, 112],
          [17, 74, 46],
          [7, 54, 24, 16, 55, 25],
          [34, 37, 13],
          // 23
          [4, 151, 121, 5, 152, 122],
          [4, 75, 47, 14, 76, 48],
          [11, 54, 24, 14, 55, 25],
          [16, 45, 15, 14, 46, 16],
          // 24
          [6, 147, 117, 4, 148, 118],
          [6, 73, 45, 14, 74, 46],
          [11, 54, 24, 16, 55, 25],
          [30, 46, 16, 2, 47, 17],
          // 25
          [8, 132, 106, 4, 133, 107],
          [8, 75, 47, 13, 76, 48],
          [7, 54, 24, 22, 55, 25],
          [22, 45, 15, 13, 46, 16],
          // 26
          [10, 142, 114, 2, 143, 115],
          [19, 74, 46, 4, 75, 47],
          [28, 50, 22, 6, 51, 23],
          [33, 46, 16, 4, 47, 17],
          // 27
          [8, 152, 122, 4, 153, 123],
          [22, 73, 45, 3, 74, 46],
          [8, 53, 23, 26, 54, 24],
          [12, 45, 15, 28, 46, 16],
          // 28
          [3, 147, 117, 10, 148, 118],
          [3, 73, 45, 23, 74, 46],
          [4, 54, 24, 31, 55, 25],
          [11, 45, 15, 31, 46, 16],
          // 29
          [7, 146, 116, 7, 147, 117],
          [21, 73, 45, 7, 74, 46],
          [1, 53, 23, 37, 54, 24],
          [19, 45, 15, 26, 46, 16],
          // 30
          [5, 145, 115, 10, 146, 116],
          [19, 75, 47, 10, 76, 48],
          [15, 54, 24, 25, 55, 25],
          [23, 45, 15, 25, 46, 16],
          // 31
          [13, 145, 115, 3, 146, 116],
          [2, 74, 46, 29, 75, 47],
          [42, 54, 24, 1, 55, 25],
          [23, 45, 15, 28, 46, 16],
          // 32
          [17, 145, 115],
          [10, 74, 46, 23, 75, 47],
          [10, 54, 24, 35, 55, 25],
          [19, 45, 15, 35, 46, 16],
          // 33
          [17, 145, 115, 1, 146, 116],
          [14, 74, 46, 21, 75, 47],
          [29, 54, 24, 19, 55, 25],
          [11, 45, 15, 46, 46, 16],
          // 34
          [13, 145, 115, 6, 146, 116],
          [14, 74, 46, 23, 75, 47],
          [44, 54, 24, 7, 55, 25],
          [59, 46, 16, 1, 47, 17],
          // 35
          [12, 151, 121, 7, 152, 122],
          [12, 75, 47, 26, 76, 48],
          [39, 54, 24, 14, 55, 25],
          [22, 45, 15, 41, 46, 16],
          // 36
          [6, 151, 121, 14, 152, 122],
          [6, 75, 47, 34, 76, 48],
          [46, 54, 24, 10, 55, 25],
          [2, 45, 15, 64, 46, 16],
          // 37
          [17, 152, 122, 4, 153, 123],
          [29, 74, 46, 14, 75, 47],
          [49, 54, 24, 10, 55, 25],
          [24, 45, 15, 46, 46, 16],
          // 38
          [4, 152, 122, 18, 153, 123],
          [13, 74, 46, 32, 75, 47],
          [48, 54, 24, 14, 55, 25],
          [42, 45, 15, 32, 46, 16],
          // 39
          [20, 147, 117, 4, 148, 118],
          [40, 75, 47, 7, 76, 48],
          [43, 54, 24, 22, 55, 25],
          [10, 45, 15, 67, 46, 16],
          // 40
          [19, 148, 118, 6, 149, 119],
          [18, 75, 47, 31, 76, 48],
          [34, 54, 24, 34, 55, 25],
          [20, 45, 15, 61, 46, 16]
        ];
        var qrRSBlock = function(totalCount, dataCount) {
          var _this2 = {};
          _this2.totalCount = totalCount;
          _this2.dataCount = dataCount;
          return _this2;
        };
        var _this = {};
        var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
          switch (errorCorrectionLevel) {
            case QRErrorCorrectionLevel.L:
              return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
            case QRErrorCorrectionLevel.M:
              return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
            case QRErrorCorrectionLevel.Q:
              return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
            case QRErrorCorrectionLevel.H:
              return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
            default:
              return void 0;
          }
        };
        _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
          var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
          if (typeof rsBlock == "undefined") {
            throw "bad rs block @ typeNumber:" + typeNumber + "/errorCorrectionLevel:" + errorCorrectionLevel;
          }
          var length = rsBlock.length / 3;
          var list = [];
          for (var i = 0; i < length; i += 1) {
            var count = rsBlock[i * 3 + 0];
            var totalCount = rsBlock[i * 3 + 1];
            var dataCount = rsBlock[i * 3 + 2];
            for (var j = 0; j < count; j += 1) {
              list.push(qrRSBlock(totalCount, dataCount));
            }
          }
          return list;
        };
        return _this;
      })();
      var qrBitBuffer = function() {
        var _buffer = [];
        var _length = 0;
        var _this = {};
        _this.getBuffer = function() {
          return _buffer;
        };
        _this.getAt = function(index) {
          var bufIndex = Math.floor(index / 8);
          return (_buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
        };
        _this.put = function(num2, length) {
          for (var i = 0; i < length; i += 1) {
            _this.putBit((num2 >>> length - i - 1 & 1) == 1);
          }
        };
        _this.getLengthInBits = function() {
          return _length;
        };
        _this.putBit = function(bit) {
          var bufIndex = Math.floor(_length / 8);
          if (_buffer.length <= bufIndex) {
            _buffer.push(0);
          }
          if (bit) {
            _buffer[bufIndex] |= 128 >>> _length % 8;
          }
          _length += 1;
        };
        return _this;
      };
      var qrNumber = function(data) {
        var _mode = QRMode.MODE_NUMBER;
        var _data = data;
        var _this = {};
        _this.getMode = function() {
          return _mode;
        };
        _this.getLength = function(buffer) {
          return _data.length;
        };
        _this.write = function(buffer) {
          var data2 = _data;
          var i = 0;
          while (i + 2 < data2.length) {
            buffer.put(strToNum(data2.substring(i, i + 3)), 10);
            i += 3;
          }
          if (i < data2.length) {
            if (data2.length - i == 1) {
              buffer.put(strToNum(data2.substring(i, i + 1)), 4);
            } else if (data2.length - i == 2) {
              buffer.put(strToNum(data2.substring(i, i + 2)), 7);
            }
          }
        };
        var strToNum = function(s) {
          var num2 = 0;
          for (var i = 0; i < s.length; i += 1) {
            num2 = num2 * 10 + chatToNum(s.charAt(i));
          }
          return num2;
        };
        var chatToNum = function(c) {
          if ("0" <= c && c <= "9") {
            return c.charCodeAt(0) - "0".charCodeAt(0);
          }
          throw "illegal char :" + c;
        };
        return _this;
      };
      var qrAlphaNum = function(data) {
        var _mode = QRMode.MODE_ALPHA_NUM;
        var _data = data;
        var _this = {};
        _this.getMode = function() {
          return _mode;
        };
        _this.getLength = function(buffer) {
          return _data.length;
        };
        _this.write = function(buffer) {
          var s = _data;
          var i = 0;
          while (i + 1 < s.length) {
            buffer.put(
              getCode(s.charAt(i)) * 45 + getCode(s.charAt(i + 1)),
              11
            );
            i += 2;
          }
          if (i < s.length) {
            buffer.put(getCode(s.charAt(i)), 6);
          }
        };
        var getCode = function(c) {
          if ("0" <= c && c <= "9") {
            return c.charCodeAt(0) - "0".charCodeAt(0);
          } else if ("A" <= c && c <= "Z") {
            return c.charCodeAt(0) - "A".charCodeAt(0) + 10;
          } else {
            switch (c) {
              case " ":
                return 36;
              case "$":
                return 37;
              case "%":
                return 38;
              case "*":
                return 39;
              case "+":
                return 40;
              case "-":
                return 41;
              case ".":
                return 42;
              case "/":
                return 43;
              case ":":
                return 44;
              default:
                throw "illegal char :" + c;
            }
          }
        };
        return _this;
      };
      var qr8BitByte = function(data) {
        var _mode = QRMode.MODE_8BIT_BYTE;
        var _data = data;
        var _bytes = qrcode3.stringToBytes(data);
        var _this = {};
        _this.getMode = function() {
          return _mode;
        };
        _this.getLength = function(buffer) {
          return _bytes.length;
        };
        _this.write = function(buffer) {
          for (var i = 0; i < _bytes.length; i += 1) {
            buffer.put(_bytes[i], 8);
          }
        };
        return _this;
      };
      var qrKanji = function(data) {
        var _mode = QRMode.MODE_KANJI;
        var _data = data;
        var stringToBytes = qrcode3.stringToBytesFuncs["SJIS"];
        if (!stringToBytes) {
          throw "sjis not supported.";
        }
        !(function(c, code) {
          var test = stringToBytes(c);
          if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
            throw "sjis not supported.";
          }
        })("\u53CB", 38726);
        var _bytes = stringToBytes(data);
        var _this = {};
        _this.getMode = function() {
          return _mode;
        };
        _this.getLength = function(buffer) {
          return ~~(_bytes.length / 2);
        };
        _this.write = function(buffer) {
          var data2 = _bytes;
          var i = 0;
          while (i + 1 < data2.length) {
            var c = (255 & data2[i]) << 8 | 255 & data2[i + 1];
            if (33088 <= c && c <= 40956) {
              c -= 33088;
            } else if (57408 <= c && c <= 60351) {
              c -= 49472;
            } else {
              throw "illegal char at " + (i + 1) + "/" + c;
            }
            c = (c >>> 8 & 255) * 192 + (c & 255);
            buffer.put(c, 13);
            i += 2;
          }
          if (i < data2.length) {
            throw "illegal char at " + (i + 1);
          }
        };
        return _this;
      };
      var byteArrayOutputStream = function() {
        var _bytes = [];
        var _this = {};
        _this.writeByte = function(b) {
          _bytes.push(b & 255);
        };
        _this.writeShort = function(i) {
          _this.writeByte(i);
          _this.writeByte(i >>> 8);
        };
        _this.writeBytes = function(b, off, len) {
          off = off || 0;
          len = len || b.length;
          for (var i = 0; i < len; i += 1) {
            _this.writeByte(b[i + off]);
          }
        };
        _this.writeString = function(s) {
          for (var i = 0; i < s.length; i += 1) {
            _this.writeByte(s.charCodeAt(i));
          }
        };
        _this.toByteArray = function() {
          return _bytes;
        };
        _this.toString = function() {
          var s = "";
          s += "[";
          for (var i = 0; i < _bytes.length; i += 1) {
            if (i > 0) {
              s += ",";
            }
            s += _bytes[i];
          }
          s += "]";
          return s;
        };
        return _this;
      };
      var base64EncodeOutputStream = function() {
        var _buffer = 0;
        var _buflen = 0;
        var _length = 0;
        var _base64 = "";
        var _this = {};
        var writeEncoded = function(b) {
          _base64 += String.fromCharCode(encode(b & 63));
        };
        var encode = function(n) {
          if (n < 0) {
          } else if (n < 26) {
            return 65 + n;
          } else if (n < 52) {
            return 97 + (n - 26);
          } else if (n < 62) {
            return 48 + (n - 52);
          } else if (n == 62) {
            return 43;
          } else if (n == 63) {
            return 47;
          }
          throw "n:" + n;
        };
        _this.writeByte = function(n) {
          _buffer = _buffer << 8 | n & 255;
          _buflen += 8;
          _length += 1;
          while (_buflen >= 6) {
            writeEncoded(_buffer >>> _buflen - 6);
            _buflen -= 6;
          }
        };
        _this.flush = function() {
          if (_buflen > 0) {
            writeEncoded(_buffer << 6 - _buflen);
            _buffer = 0;
            _buflen = 0;
          }
          if (_length % 3 != 0) {
            var padlen = 3 - _length % 3;
            for (var i = 0; i < padlen; i += 1) {
              _base64 += "=";
            }
          }
        };
        _this.toString = function() {
          return _base64;
        };
        return _this;
      };
      var base64DecodeInputStream = function(str) {
        var _str = str;
        var _pos = 0;
        var _buffer = 0;
        var _buflen = 0;
        var _this = {};
        _this.read = function() {
          while (_buflen < 8) {
            if (_pos >= _str.length) {
              if (_buflen == 0) {
                return -1;
              }
              throw "unexpected end of file./" + _buflen;
            }
            var c = _str.charAt(_pos);
            _pos += 1;
            if (c == "=") {
              _buflen = 0;
              return -1;
            } else if (c.match(/^\s$/)) {
              continue;
            }
            _buffer = _buffer << 6 | decode(c.charCodeAt(0));
            _buflen += 6;
          }
          var n = _buffer >>> _buflen - 8 & 255;
          _buflen -= 8;
          return n;
        };
        var decode = function(c) {
          if (65 <= c && c <= 90) {
            return c - 65;
          } else if (97 <= c && c <= 122) {
            return c - 97 + 26;
          } else if (48 <= c && c <= 57) {
            return c - 48 + 52;
          } else if (c == 43) {
            return 62;
          } else if (c == 47) {
            return 63;
          } else {
            throw "c:" + c;
          }
        };
        return _this;
      };
      var gifImage = function(width, height) {
        var _width = width;
        var _height = height;
        var _data = new Array(width * height);
        var _this = {};
        _this.setPixel = function(x, y, pixel) {
          _data[y * _width + x] = pixel;
        };
        _this.write = function(out) {
          out.writeString("GIF87a");
          out.writeShort(_width);
          out.writeShort(_height);
          out.writeByte(128);
          out.writeByte(0);
          out.writeByte(0);
          out.writeByte(0);
          out.writeByte(0);
          out.writeByte(0);
          out.writeByte(255);
          out.writeByte(255);
          out.writeByte(255);
          out.writeString(",");
          out.writeShort(0);
          out.writeShort(0);
          out.writeShort(_width);
          out.writeShort(_height);
          out.writeByte(0);
          var lzwMinCodeSize = 2;
          var raster = getLZWRaster(lzwMinCodeSize);
          out.writeByte(lzwMinCodeSize);
          var offset = 0;
          while (raster.length - offset > 255) {
            out.writeByte(255);
            out.writeBytes(raster, offset, 255);
            offset += 255;
          }
          out.writeByte(raster.length - offset);
          out.writeBytes(raster, offset, raster.length - offset);
          out.writeByte(0);
          out.writeString(";");
        };
        var bitOutputStream = function(out) {
          var _out = out;
          var _bitLength = 0;
          var _bitBuffer = 0;
          var _this2 = {};
          _this2.write = function(data, length) {
            if (data >>> length != 0) {
              throw "length over";
            }
            while (_bitLength + length >= 8) {
              _out.writeByte(255 & (data << _bitLength | _bitBuffer));
              length -= 8 - _bitLength;
              data >>>= 8 - _bitLength;
              _bitBuffer = 0;
              _bitLength = 0;
            }
            _bitBuffer = data << _bitLength | _bitBuffer;
            _bitLength = _bitLength + length;
          };
          _this2.flush = function() {
            if (_bitLength > 0) {
              _out.writeByte(_bitBuffer);
            }
          };
          return _this2;
        };
        var getLZWRaster = function(lzwMinCodeSize) {
          var clearCode = 1 << lzwMinCodeSize;
          var endCode = (1 << lzwMinCodeSize) + 1;
          var bitLength = lzwMinCodeSize + 1;
          var table = lzwTable();
          for (var i = 0; i < clearCode; i += 1) {
            table.add(String.fromCharCode(i));
          }
          table.add(String.fromCharCode(clearCode));
          table.add(String.fromCharCode(endCode));
          var byteOut = byteArrayOutputStream();
          var bitOut = bitOutputStream(byteOut);
          bitOut.write(clearCode, bitLength);
          var dataIndex = 0;
          var s = String.fromCharCode(_data[dataIndex]);
          dataIndex += 1;
          while (dataIndex < _data.length) {
            var c = String.fromCharCode(_data[dataIndex]);
            dataIndex += 1;
            if (table.contains(s + c)) {
              s = s + c;
            } else {
              bitOut.write(table.indexOf(s), bitLength);
              if (table.size() < 4095) {
                if (table.size() == 1 << bitLength) {
                  bitLength += 1;
                }
                table.add(s + c);
              }
              s = c;
            }
          }
          bitOut.write(table.indexOf(s), bitLength);
          bitOut.write(endCode, bitLength);
          bitOut.flush();
          return byteOut.toByteArray();
        };
        var lzwTable = function() {
          var _map = {};
          var _size = 0;
          var _this2 = {};
          _this2.add = function(key2) {
            if (_this2.contains(key2)) {
              throw "dup key:" + key2;
            }
            _map[key2] = _size;
            _size += 1;
          };
          _this2.size = function() {
            return _size;
          };
          _this2.indexOf = function(key2) {
            return _map[key2];
          };
          _this2.contains = function(key2) {
            return typeof _map[key2] != "undefined";
          };
          return _this2;
        };
        return _this;
      };
      var createDataURL = function(width, height, getPixel) {
        var gif = gifImage(width, height);
        for (var y = 0; y < height; y += 1) {
          for (var x = 0; x < width; x += 1) {
            gif.setPixel(x, y, getPixel(x, y));
          }
        }
        var b = byteArrayOutputStream();
        gif.write(b);
        var base64 = base64EncodeOutputStream();
        var bytes = b.toByteArray();
        for (var i = 0; i < bytes.length; i += 1) {
          base64.writeByte(bytes[i]);
        }
        base64.flush();
        return "data:image/gif;base64," + base64;
      };
      return qrcode3;
    })();
    !(function() {
      qrcode2.stringToBytesFuncs["UTF-8"] = function(s) {
        function toUTF8Array(str) {
          var utf8 = [];
          for (var i = 0; i < str.length; i++) {
            var charcode = str.charCodeAt(i);
            if (charcode < 128) utf8.push(charcode);
            else if (charcode < 2048) {
              utf8.push(
                192 | charcode >> 6,
                128 | charcode & 63
              );
            } else if (charcode < 55296 || charcode >= 57344) {
              utf8.push(
                224 | charcode >> 12,
                128 | charcode >> 6 & 63,
                128 | charcode & 63
              );
            } else {
              i++;
              charcode = 65536 + ((charcode & 1023) << 10 | str.charCodeAt(i) & 1023);
              utf8.push(
                240 | charcode >> 18,
                128 | charcode >> 12 & 63,
                128 | charcode >> 6 & 63,
                128 | charcode & 63
              );
            }
          }
          return utf8;
        }
        return toUTF8Array(s);
      };
    })();
    (function(factory) {
      if (typeof define === "function" && define.amd) {
        define([], factory);
      } else if (typeof exports2 === "object") {
        module2.exports = factory();
      }
    })(function() {
      return qrcode2;
    });
  }
});

// src/ws.js
var require_ws = __commonJS({
  "src/ws.js"(exports2) {
    var crypto2 = require("crypto");
    var http2 = require("http");
    var https = require("https");
    var url2 = require("url");
    var GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
    var MAX = 32 * 1024 * 1024;
    function buf(x, enc) {
      return Buffer.alloc ? Buffer.from(x, enc) : new Buffer(x, enc);
    }
    function zeros(n) {
      return Buffer.alloc ? Buffer.alloc(n) : new Buffer(n);
    }
    function accept(key2) {
      return crypto2.createHash("sha1").update(key2 + GUID).digest("base64");
    }
    function Conn(sock, isClient, maxIn) {
      var self = this;
      var chunks = [], have = 0, frag = [], fragLen = 0, closed = false;
      maxIn = maxIn || MAX;
      this.onmessage = function() {
      };
      this.onclose = function() {
      };
      function frame(op, data) {
        var n = data.length, m = isClient ? 4 : 0, h;
        if (n < 126) {
          h = zeros(2 + m);
          h[1] = n;
        } else if (n < 65536) {
          h = zeros(4 + m);
          h[1] = 126;
          h.writeUInt16BE(n, 2);
        } else {
          h = zeros(10 + m);
          h[1] = 127;
          h.writeUInt32BE(0, 2);
          h.writeUInt32BE(n, 6);
        }
        h[0] = 128 | op;
        if (isClient) {
          h[1] |= 128;
          var mask = crypto2.randomBytes(4);
          mask.copy(h, h.length - 4);
          for (var i = 0; i < n; i++) data[i] ^= mask[i & 3];
        }
        return Buffer.concat([h, data]);
      }
      function write(op, data) {
        if (closed) return;
        try {
          sock.write(frame(op, data));
        } catch (e) {
          end();
        }
      }
      function end() {
        if (closed) return;
        closed = true;
        try {
          sock.destroy();
        } catch (e) {
        }
        self.onclose();
      }
      function feed(d) {
        if (closed) return;
        chunks.push(d);
        have += d.length;
        while (!closed && parse()) {
        }
      }
      function parse() {
        if (have < 2) return false;
        if (chunks[0].length < 14 && chunks.length > 1) chunks = [Buffer.concat(chunks)];
        var b = chunks[0], len = b[1] & 127, pos2 = 2;
        if (len === 126) {
          if (have < 4) return false;
          len = b.readUInt16BE(2);
          pos2 = 4;
        } else if (len === 127) {
          if (have < 10) return false;
          if (b.readUInt32BE(2)) {
            end();
            return false;
          }
          len = b.readUInt32BE(6);
          pos2 = 10;
        }
        if (len + fragLen > maxIn) {
          end();
          return false;
        }
        var masked = b[1] & 128;
        if (masked) pos2 += 4;
        if (have < pos2 + len) return false;
        if (chunks.length > 1) {
          b = Buffer.concat(chunks);
        }
        var body = b.slice(pos2, pos2 + len);
        if (masked) {
          body = buf(body);
          for (var i = 0; i < len; i++) body[i] ^= b[pos2 - 4 + (i & 3)];
        }
        var rest = b.slice(pos2 + len);
        chunks = rest.length ? [rest] : [];
        have = rest.length;
        var op = b[0] & 15, fin = b[0] & 128;
        if (op === 8) {
          end();
          return false;
        }
        if (op === 9) {
          write(10, buf(body));
          return have > 0;
        }
        if (op === 10) return have > 0;
        frag.push(body);
        fragLen += len;
        if (fin) {
          var s = Buffer.concat(frag).toString("utf8");
          frag = [];
          fragLen = 0;
          self.onmessage(s);
        }
        return have > 0;
      }
      this.feed = feed;
      this.send = function(s) {
        write(1, buf(s, "utf8"));
      };
      this.ping = function() {
        write(9, zeros(0));
      };
      this.close = end;
      sock.setNoDelay(true);
      sock.setTimeout(0);
      sock.on("data", feed);
      sock.on("close", end);
      sock.on("end", end);
      sock.on("error", end);
    }
    exports2.serve = function(req, sock, head) {
      var key2 = req.headers["sec-websocket-key"];
      if (!key2) {
        sock.destroy();
        return null;
      }
      sock.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + accept(key2) + "\r\n\r\n");
      var c = new Conn(sock, false, 65536);
      if (head && head.length) setTimeout(function() {
        c.feed(head);
      }, 0);
      return c;
    };
    exports2.connect = function(address, cb) {
      var u = url2.parse(address), done = false, tls = u.protocol === "wss:";
      function fin(e, c) {
        if (!done) {
          done = true;
          cb(e, c);
        }
      }
      var req = (tls ? https : http2).request({
        rejectUnauthorized: false,
        host: u.hostname,
        port: u.port,
        path: u.path,
        agent: false,
        headers: { Connection: "Upgrade", Upgrade: "websocket", "Sec-WebSocket-Version": 13, "Sec-WebSocket-Key": crypto2.randomBytes(16).toString("base64") }
      });
      req.on("upgrade", function(res, sock, head) {
        var c = new Conn(sock, true);
        fin(null, c);
        if (head && head.length) c.feed(head);
      });
      req.on("response", function(res) {
        res.resume();
        fin(new Error("HTTP " + res.statusCode));
      });
      req.on("error", fin);
      req.setTimeout(4e3, function() {
        req.abort();
        fin(new Error("zaman a\u015F\u0131m\u0131"));
      });
      req.end();
    };
    exports2.buf = buf;
  }
});

// src/update.js
var require_update = __commonJS({
  "src/update.js"(exports2) {
    var http2 = require("http");
    var https = require("https");
    var url2 = require("url");
    var env = process.env;
    var API = env.TVT_API || "https://api.github.com/repos/";
    var CDN = env.TVT_CDN || "https://cdn.jsdelivr.net/gh/";
    var PURGE = env.TVT_PURGE || "https://purge.jsdelivr.net/gh/";
    function get(address, cb) {
      var o = url2.parse(address), done = false;
      function fin(e, s) {
        if (!done) {
          done = true;
          cb(e, s);
        }
      }
      o.headers = { "User-Agent": "tv-tarayici", Accept: "application/json, */*" };
      o.agent = false;
      var rq = (o.protocol === "http:" ? http2 : https).get(o, function(res) {
        var parts = [], n = 0;
        res.on("data", function(d) {
          n += d.length;
          if (n > 3e6) {
            rq.abort();
            return fin(new Error("\xE7ok b\xFCy\xFCk"));
          }
          parts.push(d);
        });
        res.on("end", function() {
          if (res.statusCode !== 200) return fin(new Error("HTTP " + res.statusCode));
          fin(null, Buffer.concat(parts).toString("utf8"));
        });
      });
      rq.on("error", fin);
      rq.setTimeout(15e3, function() {
        rq.abort();
        fin(new Error("zaman a\u015F\u0131m\u0131"));
      });
    }
    function newer(a, b) {
      a = String(a).split(".").map(Number);
      b = b.split(".").map(Number);
      for (var i = 0; i < 3; i++) {
        if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
      }
      return false;
    }
    function purge(repo, cb) {
      var left = 2;
      ["package.json", "service.js"].forEach(function(f) {
        get(PURGE + repo + "/" + f, function() {
          if (!--left && cb) cb();
        });
      });
    }
    exports2.check = function(repo, current, cb) {
      function look2(base2, fresh) {
        get(base2 + "/package.json", function(e, s) {
          if (e) return cb(e);
          var v;
          try {
            v = JSON.parse(s).version;
          } catch (x) {
            return cb(x);
          }
          if (!/^\d+\.\d+\.\d+$/.test(v)) return cb(new Error("s\xFCr\xFCm okunamad\u0131"));
          if (!newer(v, current)) return cb(null, null);
          get(base2 + "/service.js", function(e2, src) {
            if (e2) return cb(e2);
            if (src.length < 5e4 || src.indexOf('version: "' + v + '"') < 0) return cb(new Error("dosya hen\xFCz haz\u0131r de\u011Fil"));
            try {
              new Function(src);
            } catch (x) {
              return cb(x);
            }
            if (!fresh) purge(repo);
            cb(null, { ver: v, src });
          });
        });
      }
      get(API + repo + "/commits/main", function(e, s) {
        var sha;
        try {
          sha = JSON.parse(s).sha;
        } catch (x) {
        }
        if (!e && /^[0-9a-f]{40}$/.test(sha)) return look2(CDN + repo + "@" + sha);
        purge(repo, function() {
          setTimeout(function() {
            look2(CDN + repo, true);
          }, 3e3);
        });
      });
    };
  }
});

// src/rc.js
var require_rc = __commonJS({
  "src/rc.js"(exports2, module2) {
    var ws2 = require_ws();
    var KEYS2 = { up: "KEY_VOLUP", down: "KEY_VOLDOWN", mute: "KEY_MUTE", off: "KEY_POWER" };
    var NAME = ws2.buf("TV Tarayici", "utf8").toString("base64");
    module2.exports = function(o) {
      var tried = [], sock = null, ready = false, busy2 = false, queue = [], idle = null, dead = false;
      function done(state2, why2) {
        busy2 = false;
        if (state2 !== "ok") queue = [];
        o.status(state2, why2 || "");
      }
      function rest() {
        clearTimeout(idle);
        idle = setTimeout(function() {
          if (sock) {
            var s = sock;
            sock = null;
            ready = false;
            s.close();
          }
        }, 6e4);
      }
      function flush2() {
        var now = Date.now();
        queue.splice(0).forEach(function(q) {
          if (now - q.t > 45e3 || !KEYS2[q.k]) return;
          sock.send(JSON.stringify({ method: "ms.remote.control", params: { Cmd: "Click", DataOfCmd: KEYS2[q.k], Option: "false", TypeOfRemote: "SendRemoteKey" } }));
        });
        rest();
      }
      function open() {
        if (busy2 || dead) return;
        busy2 = true;
        tried = [];
        var list = [[o.ip(), 8002], ["127.0.0.1", 8002], [o.ip(), 8001], ["127.0.0.1", 8001]], why2 = "", refused = false;
        (function next() {
          var c = list.shift();
          if (!c) return done(refused ? "izin" : "yok", tried.join(", ") || why2 || "ba\u011Flan\u0131lamad\u0131");
          var t = o.token(), secure = c[1] === 8002;
          ws2.connect((secure ? "wss" : "ws") + "://" + c[0] + ":" + c[1] + "/api/v2/channels/samsung.remote.control?name=" + encodeURIComponent(NAME) + (t && secure ? "&token=" + encodeURIComponent(t) : ""), function(e, w) {
            var where = (c[0] === "127.0.0.1" ? "i\xE7 " : "a\u011F ") + c[1], t0 = Date.now();
            if (e) {
              tried.push(where + " " + (e.code || e.message));
              return next();
            }
            var over = false;
            function end(state2, d) {
              if (over) return;
              over = true;
              clearTimeout(limit);
              if (state2 !== "ok") w.close();
              done(state2, d);
            }
            var ask = setTimeout(function() {
              if (!over) o.status("bekle", "");
            }, 700);
            var limit = setTimeout(function() {
              tried.push(where + " yan\u0131ts\u0131z");
              end("izin", tried.join(", "));
            }, 45e3);
            w.onmessage = function(s) {
              var m;
              try {
                m = JSON.parse(s);
              } catch (x) {
                return;
              }
              clearTimeout(ask);
              if (m.event === "ms.channel.connect") {
                var k = m.data && m.data.token;
                if (k) o.save(String(k));
                sock = w;
                ready = true;
                end("ok");
                flush2();
              } else if (m.event === "ms.channel.unauthorized" || m.event === "ms.channel.timeOut") {
                if (t) o.save("");
                var ms = Date.now() - t0;
                tried.push(where + " " + m.event.slice(11) + " " + (ms / 1e3).toFixed(1) + " sn");
                refused = true;
                if (ms > 3e3) return end("izin", tried.join(", "));
                over = true;
                clearTimeout(limit);
                w.close();
                next();
              }
            };
            w.onclose = function() {
              clearTimeout(ask);
              if (sock === w) {
                sock = null;
                ready = false;
              }
              if (!over) {
                over = true;
                clearTimeout(limit);
                tried.push(where + " kapand\u0131");
                next();
              }
            };
          });
        })();
      }
      return {
        key: function(k) {
          queue.push({ k, t: Date.now() });
          if (queue.length > 5) queue.shift();
          if (ready && sock) flush2();
          else open();
        },
        pair: function() {
          if (ready) o.status("ok", "");
          else open();
        },
        close: function() {
          dead = true;
          clearTimeout(idle);
          if (sock) sock.close();
        }
      };
    };
  }
});

// package.json
var require_package = __commonJS({
  "package.json"(exports2, module2) {
    module2.exports = {
      name: "tv-tarayici",
      appName: "TV Taray\u0131c\u0131",
      version: "3.1.1",
      description: "Reklam engelleyicili, telefondan kontrol edilen taray\u0131c\u0131",
      packageType: "app",
      appPath: "index.html",
      serviceFile: "service.js",
      keys: ["MediaPlayPause", "MediaPlay", "MediaPause", "MediaStop", "MediaFastForward", "MediaRewind", "ColorF0Red", "ColorF1Green", "ColorF2Yellow", "ColorF3Blue"],
      scripts: {
        build: "esbuild src/service.js --bundle --platform=node --target=node4 --charset=ascii --loader:.html=text --loader:.txt=text --outfile=service.js"
      },
      devDependencies: { esbuild: "^0.25.0", "qrcode-generator": "^1.4.4" },
      license: "MIT"
    };
  }
});

// src/page.js
var require_page = __commonJS({
  "src/page.js"(exports2, module2) {
    module2.exports = function(K2, S, cfg2) {
      if (window[K2]) return;
      var log = console.debug.bind(console), str = JSON.stringify, top = false, api = {};
      try {
        top = window.top === window;
      } catch (e) {
      }
      function tell(m) {
        try {
          log(S, str(m));
        } catch (e) {
        }
      }
      function each(l, f) {
        [].forEach.call(l, f);
      }
      function all(q, r) {
        return (r || document).querySelectorAll(q);
      }
      Object.defineProperty(window, K2, { value: api, enumerable: false });
      var siteHost = location.hostname, isHome = top && location.host === "127.0.0.1:8790";
      if (!top) try {
        var up = location.ancestorOrigins;
        if (up && up.length) siteHost = up[up.length - 1].replace(/^\w+:\/\/|:\d+$/g, "");
      } catch (e) {
      }
      var raw = isHome || cfg2.raw.indexOf(siteHost.replace(/^www\./, "")) >= 0;
      var tube = /(^|\.)(youtube(-nocookie)?\.com|youtu\.be)$/.test(location.hostname);
      var cur = null, hideT;
      api.cursor = function(x, y) {
        if (!cur) {
          cur = document.createElement("div");
          cur.style.cssText = 'all:initial;position:fixed;left:0;top:0;width:34px;height:34px;z-index:2147483647;pointer-events:none;visibility:visible;will-change:transform;contain:strict;background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><path d="M3 2v25l7-6 4 10 5-2-4-10h9z" fill="#fff" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/></svg>') + '") no-repeat';
        }
        if (cur.parentNode !== document.documentElement) document.documentElement.appendChild(cur);
        cur.style.transform = "translate3d(" + (x - 3) + "px," + (y - 2) + "px,0)";
        cur.style.opacity = 1;
        clearTimeout(hideT);
        hideT = setTimeout(function() {
          cur.style.opacity = 0;
        }, 4e3);
      };
      api.scroll = function(x, y, dy) {
        var e = document.elementFromPoint(x, y);
        while (e && e !== document.body && e !== document.documentElement) {
          if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) {
            var b = e.scrollTop;
            e.scrollTop += dy;
            if (e.scrollTop !== b) return;
          }
          e = e.parentElement;
        }
        window.scrollBy(0, dy);
      };
      function typing(e) {
        return !!e && (e.isContentEditable || e.tagName === "TEXTAREA" || e.tagName === "INPUT" && !/^(button|submit|checkbox|radio|image|reset|file|range|color)$/.test(e.type));
      }
      window.addEventListener("focusin", function(e) {
        tell({ t: "focus", v: typing(e.target) });
      }, true);
      window.addEventListener("focusout", function() {
        tell({ t: "focus", v: false });
      }, true);
      var arrows = { 37: [-1, 0], 38: [0, -1], 39: [1, 0], 40: [0, 1] }, keys = { 415: "play", 19: "pause", 10252: "toggle", 413: "pause", 412: "-10", 417: "10" }, run2 = 0;
      window.addEventListener("keydown", function(ev) {
        var k = ev.keyCode, t = typing(document.activeElement), stop = true;
        if (arrows[k] && !(t && (k === 37 || k === 39))) {
          if (t) document.activeElement.blur();
          run2 = ev.repeat ? Math.min(run2 + 1, 14) : 0;
          tell({ t: "arrow", x: arrows[k][0], y: arrows[k][1], n: 14 + run2 * 5 });
        } else if (k === 13 && !t) {
          if (!ev.repeat) tell({ t: "ok" });
        } else if (k === 10009) tell({ t: "back" });
        else if (k === 404) tell({ t: "home" });
        else if (k === 405) tell({ t: "pair" });
        else if (keys[k]) tell({ t: "media", a: keys[k] });
        else stop = false;
        if (stop) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
        }
      }, true);
      api.exit = function() {
        try {
          tizen.application.getCurrentApplication().exit();
        } catch (e) {
        }
      };
      function film2() {
        var best = null, size = 0;
        each(all("video"), function(v) {
          if (v.loop && v.muted) return;
          var r = v.getBoundingClientRect(), s = r.width * r.height + (v.duration > 125 ? 1e7 : 0);
          if (r.width >= 200 && s > size) {
            size = s;
            best = v;
          }
        });
        return best;
      }
      api.media = function(a) {
        var v = film2(), p;
        if (!v || !v.readyState && !v.currentSrc && !v.getAttribute("src")) return false;
        if (a === "toggle") a = v.paused ? "play" : "pause";
        if (fillT) fillEnd(v, false);
        if (a === "play") {
          p = v.play();
          if (p && p.catch) p.catch(function() {
          });
        } else if (a === "pause") v.pause();
        else if (a === "mute") v.muted = !v.muted;
        else if (a[0] === "@") v.currentTime = Math.max(0, Math.min((v.duration || 1e9) - 1, Number(a.slice(1))));
        else if (a[0] === "x") v.playbackRate = Number(a.slice(1));
        else if (a[0] === "v") {
          v.muted = false;
          v.volume = Math.max(0, Math.min(1, v.volume + (a === "v+" ? 0.1 : -0.1)));
        } else v.currentTime = Math.max(0, v.currentTime + Number(a));
        return true;
      };
      function jw() {
        try {
          var p = window.jwplayer && window.jwplayer();
          return p && p.getCaptionsList && p.getCaptionsList().length > 1 ? p : null;
        } catch (e) {
          return null;
        }
      }
      function tracks(v) {
        return [].filter.call(v.textTracks, function(t) {
          return /subtitles|captions/.test(t.kind);
        });
      }
      var sayT = null, beat = null, levels = [], lastF = null;
      function ahead(v) {
        for (var i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime + 0.5 && v.buffered.end(i) > v.currentTime) return v.buffered.end(i) - v.currentTime;
        return 0;
      }
      var stalls = [], want = 0, fillT = null, slow = "", goal = 25;
      function fillEnd(v, play) {
        clearInterval(fillT);
        fillT = null;
        want = 0;
        if (play) {
          var p = v.play();
          if (p && p.catch) p.catch(function() {
          });
        }
      }
      function fill(v) {
        var best = ahead(v), still2 = 0, from = best, n = 0;
        want = goal;
        goal = Math.min(60, goal + 15);
        v.pause();
        fillT = setInterval(function() {
          if (!v.isConnected || v.error) return fillEnd(v, false);
          if (!v.paused) return fillEnd(v, false);
          var a = ahead(v), left = v.duration - v.currentTime;
          if (++n >= 10) slow = (a - from) / n < 0.9 ? "yetmez" : "net";
          if (a > best + 0.3) {
            best = a;
            still2 = 0;
          } else still2++;
          if (a >= want || a >= left - 1 || a > 4 && still2 >= 12 || still2 >= 45) fillEnd(v, true);
          say();
        }, 1e3);
      }
      document.addEventListener("waiting", function(e) {
        var v = e.target, now = Date.now();
        if (raw || tube || v.tagName !== "VIDEO" || v !== film2() || v.seeking || v.currentTime < 1 || !(v.duration > 125) || fillT) return;
        if (ahead(v) > 3) {
          slow = "tv";
          return;
        }
        stalls = stalls.filter(function(t) {
          return now - t < 12e4;
        });
        stalls.push(now);
        if (stalls.length < 2) return;
        slow = "net";
        stalls = [];
        fill(v);
      }, true);
      function say() {
        clearTimeout(sayT);
        sayT = null;
        var v = film2();
        if (!v || !(v.duration > 125 || v.duration === Infinity || v.error)) return;
        var p = jw(), on = -1, subs, q = v.getVideoPlaybackQuality ? v.getVideoPlaybackQuality() : { totalVideoFrames: v.webkitDecodedFrameCount || 0, droppedVideoFrames: v.webkitDroppedFrameCount || 0 };
        if (p) {
          subs = p.getCaptionsList().slice(1).map(function(c) {
            return c.label || "Altyaz\u0131";
          });
          on = p.getCurrentCaptions() - 1;
        } else subs = tracks(v).map(function(t, i) {
          if (t.mode === "showing") on = i;
          return t.label || t.language || "Altyaz\u0131 " + (i + 1);
        });
        var f = { n: q.totalVideoFrames, d: q.droppedVideoFrames }, drop2 = lastF && f.n > lastF.n ? Math.round(100 * (f.d - lastF.d) / (f.n - lastF.n)) : 0;
        lastF = f;
        tell({ t: "v", c: Math.round(v.currentTime * 10) / 10, d: v.duration === Infinity ? 0 : Math.round(v.duration || 0), p: v.paused, w: v.readyState < 3 && !v.paused, r: v.playbackRate, a: Math.round(ahead(v)), fill: want, slow, h: v.videoHeight, drop: drop2, e: v.error ? v.error.code : 0, subs: subs.slice(0, 30), on, lv: levels });
        clearTimeout(beat);
        if (!v.paused) beat = setTimeout(say, 5e3);
      }
      ["play", "playing", "pause", "waiting", "seeked", "durationchange", "ratechange", "error"].forEach(function(n) {
        document.addEventListener(n, function(e) {
          if (e.target.tagName === "VIDEO" && !sayT) sayT = setTimeout(say, 250);
        }, true);
      });
      var subStyle = null;
      function dress() {
        if (cfg2.sub === 100 && !subStyle || !document.documentElement) return;
        if (!subStyle) subStyle = document.createElement("style");
        if (!subStyle.parentNode) document.documentElement.appendChild(subStyle);
        subStyle.textContent = "::cue{font-size:" + cfg2.sub + "%!important}.jw-text-track-cue,.vjs-text-track-cue>div,.plyr__caption,.art-subtitle{zoom:" + cfg2.sub / 100 + "!important}";
      }
      document.addEventListener("playing", dress, true);
      api.sub = function(o) {
        if (o.size) {
          cfg2.sub = o.size;
          dress();
        }
        var v = film2(), p = jw();
        if (v && o.on !== void 0) {
          if (p) p.setCurrentCaptions(o.on + 1);
          else tracks(v).forEach(function(t, i) {
            t.mode = i === o.on ? "showing" : "disabled";
          });
          setTimeout(say, 200);
        }
      };
      var cap = cfg2.free ? 1e5 : Number(cfg2.q) || 720;
      function trim(s) {
        if (typeof s !== "string" || s.slice(0, 7) !== "#EXTM3U" || s.indexOf("#EXT-X-STREAM-INF") < 0) return s;
        var L = s.split("\n"), out = [], hs = [], i;
        s.replace(/#EXT-X-STREAM-INF[^\n]*RESOLUTION=\d+x(\d+)/g, function(a, h) {
          if (hs.indexOf(+h) < 0) hs.push(+h);
          return a;
        });
        if (hs.length < 2) return s;
        hs.sort(function(a, b) {
          return b - a;
        });
        levels = hs;
        var max = hs.filter(function(h) {
          return h <= cap;
        })[0] || hs[hs.length - 1];
        for (i = 0; i < L.length; i++) {
          var m = L[i].indexOf("#EXT-X-STREAM-INF") === 0 && /RESOLUTION=\d+x(\d+)/.exec(L[i]);
          if (m && Number(m[1]) > max) {
            i++;
            while (i < L.length && (!L[i].trim() || L[i][0] === "#")) i++;
            continue;
          }
          out.push(L[i]);
        }
        return out.join("\n");
      }
      if (!isHome && !tube) {
        ["response", "responseText"].forEach(function(n) {
          var d = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, n);
          if (d && d.get) Object.defineProperty(XMLHttpRequest.prototype, n, { configurable: true, enumerable: true, get: function() {
            return trim(d.get.call(this));
          } });
        });
        var rt = window.Response && Response.prototype.text;
        if (rt) Response.prototype.text = function() {
          return rt.call(this).then(trim);
        };
      }
      api.why = function() {
        var o = [(top ? "SAYFA " : "\xC7ER\xC7EVE ") + location.hostname + " " + document.readyState];
        each(all("video"), function(v) {
          if (o.length < 6) o.push("video " + Math.round(v.getBoundingClientRect().width) + "px " + v.readyState + "/" + v.networkState + (v.paused ? " duruyor " : " oynuyor ") + Math.round(v.currentTime) + "/" + Math.round(v.duration || 0) + (v.error ? " HATA " + v.error.code : ""));
        });
        var seg = performance.getEntriesByType ? performance.getEntriesByType("resource").filter(function(r) {
          return /xmlhttprequest|fetch/.test(r.initiatorType) && r.duration > 50;
        }).slice(-6) : [];
        if (all("video").length && seg.length) o.push("PAR\xC7A " + seg.map(function(r) {
          return (r.duration / 1e3).toFixed(1) + " sn" + (r.transferSize ? "/" + Math.round(r.transferSize / 1024) + " KB" : "");
        }).join(", "));
        if (!top) return o.length > 1 ? o.join(" | ") : "";
        return new Promise(function(ok) {
          var a = performance.now(), prev = a, n = 0, worst = 0;
          (function step2() {
            var t = performance.now();
            worst = Math.max(worst, t - prev);
            prev = t;
            n++;
            if (t - a < 1500) return requestAnimationFrame(step2);
            o.push("HIZ " + Math.round(n / (t - a) * 1e3) + " kare/sn, tak\u0131lma " + Math.round(worst) + " ms, \xF6\u011Fe " + all("*").length + (stage ? ", oynat\u0131c\u0131" : curtain ? ", perde" : ", sayfa"));
            ok(o.join(" | "));
          })();
          setTimeout(function() {
            ok(o.join(" | ") + " | HIZ \xF6l\xE7\xFClemedi");
          }, 4e3);
        });
      };
      var stage = null, curtain = null;
      if (!raw) {
        window.open = function() {
          tell({ t: "popup" });
          return null;
        };
        var skipSay = /reklam[ıi]?\s*(geç|atla|kapat)|skip\s*(this\s*)?ad|^\s*(geç|atla|skip)\s*[»>›]*\s*$/i, adSay = /reklam|\badvert|\bad\s*(\d|will|ends)|sponsor/i, adT = null;
        var adOf = function(v) {
          if (!(v.duration > 3 && v.duration <= 125) || v.loop) return null;
          var b = v, i = 0, hit = false, skip = null, r = v.getBoundingClientRect();
          while (b.parentElement && b.parentElement !== document.body && i++ < 5) {
            var q = b.parentElement.getBoundingClientRect();
            if (q.width * q.height > r.width * r.height * 1.6) break;
            b = b.parentElement;
          }
          each(all("button,a,div,span,p", b), function(e) {
            if (e.children.length > 3) return;
            var t = e.textContent.trim();
            if (!t || t.length > 70 || !e.offsetWidth || e.offsetHeight > 200) return;
            if (skipSay.test(t)) {
              skip = e;
              hit = true;
            } else if (adSay.test(t)) hit = true;
          });
          return hit ? { skip } : null;
        };
        if (!tube) document.addEventListener("playing", function(e) {
          var v = e.target, loud, n = 0;
          if (v.tagName !== "VIDEO" || adT || !adOf(v)) return;
          loud = !v.muted;
          v.muted = true;
          tell({ t: "ad", v: true });
          adT = setInterval(function() {
            var a = v.isConnected && !v.ended && adOf(v);
            if (a && ++n < 260) {
              if (a.skip && !a.skip.disabled) a.skip.click();
              return;
            }
            clearInterval(adT);
            adT = null;
            if (loud) v.muted = false;
            tell({ t: "ad", v: false });
          }, 500);
        }, true);
      }
      if (!top || isHome) {
        if (isHome) document.addEventListener("DOMContentLoaded", function() {
          tell({ t: "ready", title: "", w: innerWidth, h: innerHeight });
        });
        return;
      }
      var spam = /bahis|casino|kumar|rulet|(deneme|ho[şs]\s?geldin|yat[ıi]r[ıi]m|kay[ıi]p)\s*bonus|(^|[^a-z])(?!alphabet|tibet)[a-z]{2,}bet([^a-z]|$)/i;
      function clean(s) {
        return String(s || "").replace(/\s+/g, " ").trim();
      }
      function abs(u) {
        try {
          var x = new URL(u, document.baseURI);
          return /^https?:$/.test(x.protocol) ? x.href : "";
        } catch (e) {
          return "";
        }
      }
      function picOf(i) {
        if (!i) return "";
        var u = i.getAttribute("data-src") || i.getAttribute("data-original") || i.getAttribute("data-lazy-src") || i.currentSrc || i.getAttribute("src") || (i.getAttribute("srcset") || i.getAttribute("data-srcset") || "").trim().split(/\s/)[0];
        return u && u.slice(0, 5) !== "data:" ? abs(u) : "";
      }
      function words(a) {
        var w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT, null, false), out = [], n;
        while (out.length < 6 && (n = w.nextNode())) {
          var t = clean(n.nodeValue);
          if (t && !/^(STYLE|SCRIPT|NOSCRIPT)$/.test(n.parentNode.tagName) && out.indexOf(t) < 0) out.push(t);
        }
        return out;
      }
      var D = document, HERE = "";
      function at() {
        return HERE || location.href.split("#")[0];
      }
      function list() {
        var by = {}, items = [], head = "", here = at(), own = location.hostname;
        each(all("h1,h2,h3,a[href]", D), function(a) {
          if (a.tagName !== "A") {
            if (!a.closest("a") && !a.querySelector("a")) head = clean(a.textContent).slice(0, 60);
            return;
          }
          if (items.length >= 500 || !/^https?:$/.test(a.protocol)) return;
          var u = a.href.split("#")[0], i = a.querySelector("img"), p = a, n = 0, card = a;
          if (u === here || u.length > 1500) return;
          while (n++ < 2 && (p = p.parentElement) && p !== D.body) {
            if ([].some.call(all("a[href]", p), function(x) {
              return x.href.split("#")[0] !== u;
            })) break;
            card = p;
            i = i || p.querySelector("img");
          }
          var w = words(card), t = clean(a.getAttribute("title")) || clean(i && i.alt) || w[0] || "", sub = w.filter(function(x) {
            return t.toLowerCase().indexOf(x.toLowerCase()) < 0 && !/^\d{1,2}$|^(detay|izle|hemen izle|devam)$/i.test(x);
          }).join(" \xB7 ");
          if (spam.test((a.href + " " + t + " " + sub).replace(own, "").replace(/İ/g, "i")) && a.hostname !== own || /(deneme|ho[şs]\s?geldin)\s*bonus/i.test(t + sub)) return;
          var pic = picOf(i), o = by[u];
          if (o) {
            if (!o.i) o.i = pic;
            if (!o.t) o.t = t.slice(0, 120);
            if (!o.s && sub) o.s = sub.slice(0, 100);
            return;
          }
          o = by[u] = { u, t: t.slice(0, 120), s: sub.slice(0, 100), i: pic, h: head };
          items.push(o);
        });
        items = items.filter(function(o) {
          return o.t;
        });
        return { items, find: !!box(), next: !!nextEl() };
      }
      api.list = function() {
        return str(list());
      };
      function box() {
        return [].filter.call(all("input", D), function(i) {
          return /^(search|text)$/.test(i.type) && (i.type === "search" || /^(q|s|search|query|ara|arama|kelime|keyword)$/i.test(i.name || i.id) || /\bara\b|arama|search/i.test(i.placeholder));
        })[0] || null;
      }
      api.find = function(t) {
        var i = box();
        if (!i) return false;
        var set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        i.focus();
        set.call(i, t);
        i.dispatchEvent(new Event("input", { bubbles: true }));
        i.dispatchEvent(new Event("change", { bubbles: true }));
        ["keydown", "keyup"].forEach(function(n) {
          var e = new KeyboardEvent(n, { key: "Enter", bubbles: true, cancelable: true });
          try {
            Object.defineProperty(e, "keyCode", { value: 13 });
          } catch (x) {
          }
          i.dispatchEvent(e);
        });
        var f = i.form, b = f && f.querySelector("button:not([type=button]),input[type=submit]");
        if (b) b.click();
        else if (f) f.submit();
        return true;
      };
      function nextEl() {
        var here = at(), links = [].slice.call(all("a[href]", D)), hit = null, m = /^(.*(?:b(?:o|ö|%C3%B6)l(?:u|ü|%C3%BC)m|episode|ep)[-_\/=]?)(\d+)(.*)$/i.exec(here) || /^(.*[-_\/])(\d+)([-_.]?(?:b(?:o|ö|%C3%B6)l(?:u|ü|%C3%BC)m|episode).*)$/i.exec(here);
        if (m) {
          var n = String(+m[2] + 1);
          while (n.length < m[2].length) n = "0" + n;
          var want2 = (m[1] + n + m[3]).replace(/\/$/, "");
          hit = links.filter(function(a) {
            return a.href.split("#")[0].replace(/\/$/, "") === want2;
          })[0];
        }
        return hit || links.filter(function(a) {
          var t = clean(a.textContent + " " + a.title);
          return a.hostname === location.hostname && t.length < 90 && a.href.split("#")[0] !== here && /sonraki\s*b[öo]l[üu]m|next\s*episode/i.test(t);
        })[0] || null;
      }
      api.next = function() {
        var e = nextEl();
        if (e) location.href = e.href;
        return !!e;
      };
      function playable() {
        if (/^https?:\/\/[^\/]+\/?$/.test(HERE)) return false;
        var box2 = '[id*="player" i],[class*="player" i],[id*="oynat" i],[class*="oynat" i],[class*="embed" i],[id*="embed" i]';
        return [].some.call(all("video,iframe", D), function(e) {
          if (e.tagName === "VIDEO") return !e.hasAttribute("loop");
          var u = e.getAttribute("src") || e.getAttribute("data-src") || e.getAttribute("data-lazy-src") || "";
          return !/youtu|google|facebook|disqus|twitter/i.test(u) && !spam.test(u) && (e.hasAttribute("allowfullscreen") || /player|embed|oynat|video|play/i.test(u) || !!e.closest(box2));
        }) || /b(o|ö|%C3%B6)l(u|ü|%C3%BC)m|episode|film|movie|watch/i.test(HERE.replace(/^https?:\/\/[^\/]+/, "")) && [].some.call(all(box2, D), function(e) {
          return !/^(A|BUTTON|I|SPAN|SVG|LI|LINK|SCRIPT)$/i.test(e.tagName) && !e.querySelector("a[href] img");
        });
      }
      function form() {
        var i = box(), f = i && i.form;
        if (!f || !i.name || (f.getAttribute("method") || "get").toLowerCase() !== "get") return null;
        var a = f.getAttribute("action"), q = [];
        if (/^\s*(#|javascript:)/i.test(a || "")) return null;
        each(all("input[type=hidden][name]", f), function(h) {
          q.push(encodeURIComponent(h.name) + "=" + encodeURIComponent(h.value));
        });
        q.push(encodeURIComponent(i.name) + "=");
        return new URL(a || HERE, HERE).href.replace(/[?#].*$/, "") + "?" + q.join("&");
      }
      api.read = function(u, from) {
        var stop = window.AbortController ? new AbortController() : null, t = setTimeout(function() {
          if (stop) stop.abort();
        }, 15e3), end, code;
        var opt = { credentials: "include", headers: { Accept: "text/html,application/xhtml+xml" } };
        if (stop) opt.signal = stop.signal;
        if (from) opt.referrer = from;
        return fetch(u, opt).then(function(r) {
          end = r.url || u;
          code = r.status;
          if (!r.ok || !/html/.test(r.headers.get("content-type") || "")) throw new Error("durum " + code);
          var c = /charset=["']?([\w-]+)/i.exec(r.headers.get("content-type")) || [0, "utf-8"];
          return r.arrayBuffer().then(function(b) {
            return new TextDecoder(c[1]).decode(b);
          });
        }).then(function(s) {
          clearTimeout(t);
          var d = new DOMParser().parseFromString(s, "text/html");
          if (!d.querySelector("base[href]")) {
            var b = d.createElement("base");
            b.href = end;
            d.head.insertBefore(b, d.head.firstChild);
          }
          D = d;
          HERE = end.split("#")[0];
          try {
            return str({ u: HERE, title: clean(d.title), play: playable(), form: form(), list: list() });
          } finally {
            D = document;
            HERE = "";
          }
        }).catch(function(e) {
          clearTimeout(t);
          return str({ code: code || 0, err: String(e && e.message).slice(0, 100) });
        });
      };
      if (location.pathname === "/robots.txt" && !raw) {
        var name = "", still = false, wait = [], read = api.read, eye = new MutationObserver(function() {
          if (document.body) {
            eye.disconnect();
            window.stop();
            still = true;
            api.card(name);
            wait.splice(0).forEach(function(f) {
              f();
            });
          }
        });
        api.read = function(u, from) {
          return new Promise(function(ok) {
            if (still) ok();
            else wait.push(ok);
          }).then(function() {
            return read(u, from);
          });
        };
        api.card = function(t) {
          name = t;
          if (!still) return;
          document.body.textContent = "";
          document.body.style.cssText = "margin:0;background:#0b0b0d";
          document.body.appendChild(draw(t));
        };
        eye.observe(document, { childList: true, subtree: true });
        return;
      }
      function ready() {
        tell({ t: "ready", title: document.title, w: innerWidth, h: innerHeight });
      }
      document.addEventListener("DOMContentLoaded", function() {
        ready();
        setTimeout(ready, 2500);
      });
      window.addEventListener("load", ready);
      if (raw) return;
      var css = document.createElement("style");
      css.textContent = "[data-tva]>:not([data-tva]):not([data-tvs]){display:none!important}html[data-tvf],[data-tva]{overflow:hidden!important;background:#000!important;transform:none!important;filter:none!important;perspective:none!important;contain:none!important;will-change:auto!important;opacity:1!important;animation:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;visibility:visible!important}[data-tvs]{position:fixed!important;left:0!important;top:0!important;right:auto!important;bottom:auto!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;min-width:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;transform:none!important;z-index:2147483000!important;background:#000!important;display:block!important}[data-tvp]{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;transform:none!important}html[data-tvc] body,html[data-tvc] body *{visibility:hidden!important;animation:none!important;transition:none!important}html[data-tvc]{background:#000!important;overflow:hidden!important}";
      function big(e, w) {
        var r = e.getBoundingClientRect();
        return r.width >= (w || 400) && r.height >= 200 && r.width / r.height > 1.1 && r.width / r.height < 2.9 ? r.width * r.height : 0;
      }
      function media2(r) {
        var best = null, size = 0;
        each(all("video,iframe", r), function(e) {
          if (e.tagName === "VIDEO" && e.loop && e.muted && !e.controls) return;
          if (e.tagName === "IFRAME" && spam.test(e.src.replace(location.hostname, ""))) return;
          var s = big(e, 300);
          if (s > size) {
            size = s;
            best = e;
          }
        });
        return best;
      }
      function mark(name2, on) {
        each(all("[" + name2 + "]"), function(e) {
          if (on.indexOf(e) < 0) e.removeAttribute(name2);
        });
        on.forEach(function(e) {
          if (!e.hasAttribute(name2)) e.setAttribute(name2, "");
        });
      }
      function quiet(e) {
        if (e.tagName === "IFRAME" || cfg2.free || !(e.loop || e.muted && e.autoplay)) return;
        try {
          e.pause();
          each(all("source", e), function(s) {
            s.parentNode.removeChild(s);
          });
          e.removeAttribute("src");
          e.load();
        } catch (x) {
        }
      }
      function inner() {
        var m = media2(stage), path = [];
        if (!m || m === stage) return;
        while (m && m !== stage) {
          path.push(m);
          m = m.parentElement;
        }
        mark("data-tvp", path);
      }
      function setStage() {
        var m = media2(document), box2 = null, size = 0;
        if (m && !big(m)) m = null;
        if (!m) each(all('[id*="player" i],[class*="player" i],[id*="oynat" i]'), function(e2) {
          var s = big(e2);
          if (s > size && !e2.querySelector("a[href] img")) {
            size = s;
            box2 = e2;
          }
        });
        var e = m || box2;
        if (!e) return false;
        var a = e.getBoundingClientRect(), p, up2 = [];
        while (e.parentElement && e.parentElement !== document.body) {
          var r = e.parentElement.getBoundingClientRect();
          if (r.width * r.height > a.width * a.height * 1.35) break;
          e = e.parentElement;
        }
        for (p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) up2.push(p);
        if (!up2.length) return false;
        drop();
        stage = e;
        mark("data-tva", up2);
        mark("data-tvs", [e]);
        document.documentElement.setAttribute("data-tvf", "");
        each(all("video,iframe"), function(x) {
          if (!e.contains(x)) quiet(x);
        });
        inner();
        tell({ t: "stage", v: true });
        return true;
      }
      function drop() {
        ["data-tva", "data-tvs", "data-tvp"].forEach(function(n) {
          mark(n, []);
        });
        document.documentElement.removeAttribute("data-tvf");
        stage = null;
        api.bare();
      }
      function draw(name2) {
        var n = document.createElement("div"), t = document.createElement("div"), s = document.createElement("div");
        n.style.cssText = "all:initial;position:fixed;left:0;top:0;width:100vw;height:100vh;background:#0b0b0d;z-index:2147482000;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:sans-serif;color:#fff;visibility:visible";
        t.style.cssText = "font-size:44px;font-weight:700;margin:0 80px 18px;text-align:center";
        s.style.cssText = "font-size:26px;color:#a9a9b2";
        t.textContent = (name2 === void 0 ? document.title : name2).slice(0, 80);
        s.textContent = "Telefondan se\xE7in. Sayfay\u0131 g\xF6rmek i\xE7in kumandada bir ok tu\u015Funa bas\u0131n.";
        n.appendChild(t);
        n.appendChild(s);
        return n;
      }
      api.bare = function() {
        document.documentElement.removeAttribute("data-tvc");
        if (curtain) {
          curtain.remove();
          curtain = null;
        }
      };
      api.show = function() {
        shown = true;
        if (stage) drop();
        api.bare();
        tell({ t: "stage", v: false });
      };
      api.simple = function() {
        shown = false;
        tries = 0;
        look2();
      };
      var shown = false, tries = 0, lookT = null, empty = 0;
      function look2() {
        clearTimeout(lookT);
        if (shown) return;
        if (stage) {
          if (!stage.isConnected) {
            drop();
            tries = 0;
            tell({ t: "stage", v: false });
          } else {
            inner();
            if (media2(stage)) empty = 0;
            else if (++empty >= 3 && empty % 3 === 0 && empty < 60 && [].some.call(all("video,iframe"), function(x) {
              return !stage.contains(x) && !(x.loop && x.muted);
            })) {
              var old = stage;
              drop();
              if (!setStage()) tell({ t: "stage", v: false });
              else if (stage !== old) empty = 0;
            }
          }
        } else if (!setStage() && !curtain && cfg2.phone && all("a[href] img").length >= 6) {
          document.documentElement.setAttribute("data-tvc", "");
          curtain = draw();
          document.documentElement.appendChild(curtain);
          each(all("video"), quiet);
        }
        tries++;
        if (stage || tries < 25) lookT = setTimeout(look2, tries < 25 || empty && empty < 60 ? 1e3 : 4e3);
      }
      document.addEventListener("DOMContentLoaded", function() {
        document.head.appendChild(css);
        look2();
      });
    };
  }
});

// src/pair.js
var require_pair = __commonJS({
  "src/pair.js"(exports2, module2) {
    module2.exports = function(addr, code, svg) {
      var f = document.fullscreenElement || document.webkitFullscreenElement;
      if (f && f.tagName === "IFRAME" || window.top !== window && !f) return;
      var h = f && f.tagName !== "VIDEO" ? f : document.documentElement, box = document.createElement("div");
      box.style.cssText = "all:initial;position:fixed;right:3%;top:5%;z-index:2147483647;pointer-events:none;width:300px";
      var r = box.attachShadow({ mode: "closed" }), c = document.createElement("div");
      c.style.cssText = "background:#eef5f1;color:#0d1615;font:600 24px sans-serif;padding:24px;border-radius:24px;text-align:center";
      var q = document.importNode(new DOMParser().parseFromString(svg, "image/svg+xml").documentElement, true);
      q.style.cssText = "width:252px;height:252px;display:block;margin:0 auto 14px";
      c.appendChild(q);
      [addr, "Kod: " + code].forEach(function(t) {
        var d = document.createElement("div");
        d.textContent = t;
        d.style.marginTop = "4px";
        c.appendChild(d);
      });
      r.appendChild(c);
      h.appendChild(box);
      window.kapat = function() {
        box.remove();
      };
      setTimeout(window.kapat, 25e3);
    };
  }
});

// src/phone.html
var require_phone = __commonJS({
  "src/phone.html"(exports2, module2) {
    module2.exports = "<!DOCTYPE html>\n<html lang=\"tr\"><head><meta charset=\"utf-8\"><title>TV Taray\u0131c\u0131</title>\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#0b0b0d\">\n<meta name=\"apple-mobile-web-app-capable\" content=\"yes\"><meta name=\"mobile-web-app-capable\" content=\"yes\"><meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black\">\n<style>\n:root{--bg:#0b0b0d;--s1:#17171b;--s2:#232329;--mu:#a9a9b2;--ac:#f2b544}\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\nhtml,body{height:100%;margin:0;overflow:hidden;overscroll-behavior:none;background:var(--bg)}\nbody{color:#fff;font:16px/1.35 system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;height:100dvh}\n[hidden]{display:none!important}h1,h2,p{margin:0}\nbutton,input{font:inherit;color:inherit;border:0;margin:0;padding:0;background:none}\nbutton{min-height:48px;touch-action:manipulation;user-select:none;-webkit-user-select:none}button:active{opacity:.55}button:focus-visible,input:focus-visible{outline:2px solid var(--ac);outline-offset:1px}\ninput{width:100%;min-width:0;min-height:50px;padding:0 16px;border-radius:12px;background:var(--s2)}input::placeholder{color:var(--mu)}\nheader{display:flex;align-items:center;gap:4px;padding:calc(env(safe-area-inset-top) + 6px) 8px 6px;flex:none}\nheader div{flex:1;min-width:0}header b,header span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}header span{color:var(--mu);font-size:13px}\n.ic{width:48px;font-size:24px;flex:none}\nmain{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px 16px 24px}\nform{display:flex;gap:8px;margin-bottom:16px}form button,.bt{background:var(--s2);border-radius:12px;padding:0 18px;font-weight:600;flex:none}.pr{background:var(--ac)!important;color:#111}\nh2{font-size:17px;margin:22px 0 10px}.nt{color:var(--mu);font-size:14px}\n.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 10px}\n.cards{align-items:start}.cards button{text-align:left;display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;min-width:0}.cards img{display:block;width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:10px;background:var(--s2)}\n.cards b,.cards small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}.cards b{font-size:14px;margin-top:6px;font-weight:600}.cards small{font-size:12px;color:var(--mu)}\n.rows button{display:block;width:100%;text-align:left;padding:10px 0;border-bottom:1px solid var(--s2);overflow-wrap:anywhere}.rows small{display:block;color:var(--mu);font-size:13px}\n.rw{display:flex}.rw>button:first-child{flex:1;min-width:0}.rw .x{width:48px;flex:none;color:var(--mu);text-align:center}\nnav{display:flex;flex:none;background:var(--s1);padding-bottom:env(safe-area-inset-bottom)}nav button{flex:1;min-height:56px;font-size:14px;color:var(--mu);font-weight:600}nav [aria-current=true]{color:var(--ac)}\n#film{display:flex;flex-direction:column;gap:18px;padding-top:12px}#ft{font-size:21px;line-height:1.25;font-weight:700}#fs{min-height:22px;color:var(--mu)}#fs.er{color:#ff9aa5}\ninput[type=range]{padding:0;min-height:40px;background:none;accent-color:var(--ac)}.tm{display:flex;justify-content:space-between;color:var(--mu);font-size:13px;font-variant-numeric:tabular-nums}\n.pl{display:flex;justify-content:center;gap:16px}.pl button{width:76px;height:76px;border-radius:50%;background:var(--s2);font-weight:700}.pl .pr{width:92px;height:92px;font-size:17px;margin-top:-8px}\n.sg{display:flex;gap:8px;flex-wrap:wrap}.sg button{flex:1;min-width:64px;background:var(--s2);border-radius:12px;padding:0 8px}.sg [aria-pressed=true]{background:#fff;color:#111;font-weight:700}\n#pad{flex:1;min-height:220px;background:var(--s1);border-radius:18px;display:flex;align-items:center;justify-content:center;text-align:center;color:var(--mu);touch-action:none;margin-bottom:12px;user-select:none;-webkit-user-select:none}\n#sayfa{display:flex;flex-direction:column}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;color:var(--mu);user-select:text;-webkit-user-select:text}\n#toast{position:fixed;left:16px;right:16px;bottom:calc(env(safe-area-inset-bottom) + 72px);background:#fff;color:#111;border-radius:12px;padding:14px 16px;font-weight:600;display:none;z-index:9}\n#gate{position:fixed;inset:0;background:var(--bg);padding:20vh 24px;z-index:8;display:none}#gate p{color:var(--mu);margin:8px 0 20px}\n</style></head><body>\n<header><button class=\"ic\" data-c=\"back\" aria-label=\"Geri\">\u2039</button><div><b id=\"ti\">Ba\u011Flan\u0131yor</b><span id=\"ss\"></span></div><button class=\"ic\" data-c=\"reload\" aria-label=\"Yenile\">\u21BB</button></header>\n\n<main id=\"ana\"><form id=\"af\"><input id=\"u\" placeholder=\"Site adresi veya arama\" enterkeyhint=\"go\" autocapitalize=\"off\" autocorrect=\"off\" autocomplete=\"off\" spellcheck=\"false\"><button class=\"pr\">A\xE7</button></form>\n<h2>Son a\xE7\u0131lanlar</h2><div class=\"rows\" id=\"rc\"></div><h2>Favoriler</h2><div class=\"rows\" id=\"fv\"></div>\n<h2>TV</h2><div class=\"sg\"><button data-k=\"down\">Ses \u2212</button><button data-k=\"up\">Ses +</button><button data-k=\"mute\">Sessiz</button><button id=\"off\">Kapat</button></div>\n<h2>Sorun giderme</h2><div class=\"sg\"><button data-c=\"why\" id=\"wb\">H\u0131z\u0131 \xF6l\xE7</button><button data-c=\"update\">G\xFCncelle</button><button data-c=\"clear\">Ge\xE7mi\u015Fi sil</button></div><pre id=\"wy\"></pre><p class=\"nt\" id=\"vr\"></p></main>\n\n<main id=\"sec\" hidden><form id=\"sf\" hidden><input id=\"q\" placeholder=\"Bu sitede ara\" enterkeyhint=\"search\" autocorrect=\"off\" autocomplete=\"off\"><button>Ara</button></form><div id=\"ls\"></div></main>\n\n<main id=\"film\" hidden><div><p id=\"ft\"></p><p id=\"fs\" role=\"status\"></p></div>\n<div><input type=\"range\" id=\"sk\" min=\"0\" max=\"100\" value=\"0\" aria-label=\"Konum\"><div class=\"tm\"><span id=\"t1\">0:00</span><span id=\"t2\">0:00</span></div></div>\n<div class=\"pl\"><button data-a=\"-10\">\u221210 sn</button><button data-a=\"toggle\" class=\"pr\" id=\"pp\">Oynat</button><button data-a=\"30\">+30 sn</button></div>\n<div id=\"np\" hidden><div class=\"sg\"><button data-c=\"other\" id=\"ot\"></button><button data-c=\"why\">Neden donuyor?</button></div><pre id=\"w2\"></pre></div>\n<button class=\"bt\" data-c=\"next\" id=\"nx\" hidden>Sonraki b\xF6l\xFCm</button>\n<div><h2 style=\"margin-top:0\">En y\xFCksek kalite</h2><div class=\"sg\" id=\"cp\"></div><p class=\"nt\" style=\"margin-top:8px\" id=\"cn\"></p></div>\n<div><h2 style=\"margin-top:0\">Ses</h2><div class=\"sg\"><button data-k=\"down\">Ses \u2212</button><button data-k=\"up\">Ses +</button><button data-k=\"mute\">Sessiz</button></div></div>\n<div id=\"sb\" hidden><h2 style=\"margin-top:0\">Altyaz\u0131</h2><div class=\"sg\" id=\"sl\"></div><div class=\"sg\" style=\"margin-top:8px\"><button data-z=\"-25\">K\xFC\xE7\xFClt</button><button data-z=\"25\">B\xFCy\xFCt</button></div></div></main>\n\n<main id=\"sayfa\" hidden><p class=\"nt\" style=\"margin-bottom:10px\">Giri\u015F yapma, do\u011Frulama ya da listede \xE7\u0131kmayan d\xFC\u011Fmeler i\xE7in sayfan\u0131n kendisi.</p>\n<div id=\"pad\">\u0130mleci kayd\u0131r\u0131n, t\u0131klamak i\xE7in dokunun<br>Sayfay\u0131 iki parmakla kayd\u0131r\u0131n</div>\n<form id=\"kf\"><input id=\"kt\" placeholder=\"TV'ye yaz\" autocapitalize=\"off\" autocorrect=\"off\" autocomplete=\"off\"><button>Yaz</button></form>\n<div class=\"sg\"><button id=\"sh\"></button><button data-c=\"fav\">Favoriye ekle</button></div><div class=\"sg\" style=\"margin-top:8px\"><button id=\"rw\"></button></div></main>\n\n<nav><button data-v=\"ana\">Ana sayfa</button><button data-v=\"sec\">Se\xE7</button><button data-v=\"film\">Oynat\u0131c\u0131</button><button data-v=\"sayfa\">Sayfa</button></nav>\n<div id=\"gate\"><h1>Kodu girin</h1><p>Kod TV ekran\u0131nda yaz\u0131yor.</p><form id=\"gf\"><input id=\"g\" autocapitalize=\"off\" autocomplete=\"off\" autocorrect=\"off\"><button class=\"pr\">Ba\u011Flan</button></form></div>\n<div id=\"toast\" role=\"status\"></div>\n<script>\nconst $ = i => document.getElementById(i), all = q => document.querySelectorAll(q);\nconst get = k => { try { return localStorage[k] || ''; } catch (e) { return ''; } }, put = (k, v) => { try { localStorage[k] = v; } catch (e) {} };\nlet code = location.hash.slice(1) || get('code'), s = null, w = null, tt, denied = false, now = 'ana', list = null, listU = '', at = 0, drag = false;\nput('code', code); const keep = () => { try { history.replaceState(null, '', code ? '/#' + code : '/'); } catch (e) {} }; keep();\nconst send = o => { if (w && w.readyState === 1) w.send(JSON.stringify(o)); };\nfunction el(t, c, x) { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }\nfunction toast(t) { $('toast').textContent = t; $('toast').style.display = 'block'; clearTimeout(tt); tt = setTimeout(() => $('toast').style.display = 'none', 3200); }\nfunction gate(on) { $('gate').style.display = on ? 'block' : 'none'; }\nfunction open() {\n  if (w && w.readyState < 2) return;\n  const c = w = new WebSocket('ws://' + location.host + '/ws'); let first = true;\n  c.onopen = () => c.send(JSON.stringify(code ? { code } : { hello: 1 }));\n  if (!code) gate(true);\n  c.onmessage = e => {\n    const m = JSON.parse(e.data);\n    if (m.denied) { denied = true; code = ''; put('code', ''); toast('Kod yanl\u0131\u015F veya de\u011Fi\u015Fmi\u015F'); w = null; c.onclose = null; return open(); }\n    if (m.toast) toast(m.toast);\n    if (m.nores) noRes(m.nores);\n    if ('list' in m) {\n      // Ayn\u0131 sayfada aramadan sonra gelen yeni ba\u011Flant\u0131lar arama sonucudur, en \xFCste al\u0131n\u0131r\n      if (m.list && find && list && m.u === listU) { const old = new Set(list.items.map(o => o.u)), n = m.list.items.filter(o => !old.has(o.u)); if (n.length) { n.forEach(o => o.f = 1); m.list.items = n.concat(m.list.items.filter(o => old.has(o.u))); $('sec').scrollTop = 0; find = false; } }\n      list = m.list; listU = m.u || ''; drawList(); }\n    if (m.state) {\n      const p = s || {}; s = m.state; at = Date.now();\n      if (p.ver && p.ver !== s.ver) return location.reload();\n      gate(false); if (first) { keep(); first = false; }\n      if (s.stage && !p.stage) view('film'); else if (p.url !== s.url && s.home) view('ana'); else if (p.url !== s.url && now !== 'sayfa') view('sec');\n      if (s.typing && !p.typing && now === 'sayfa') $('kt').focus();\n      draw();\n    }\n  };\n  c.onclose = () => { if (w !== c) return; $('ti').textContent = 'TV ba\u011Flant\u0131s\u0131 yok'; $('ss').textContent = 'Yeniden deneniyor'; if (!denied) setTimeout(open, 1500); };\n}\ndocument.addEventListener('visibilitychange', () => { if (!document.hidden && !denied) open(); });\nfunction view(v) { now = v; ['ana', 'sec', 'film', 'sayfa'].forEach(i => $(i).hidden = i !== v); all('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.v === v)); }\nconst time = n => { n = Math.max(0, Math.floor(n || 0)); const h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60, x = String(n % 60).padStart(2, '0'); return h ? h + ':' + String(m).padStart(2, '0') + ':' + x : m + ':' + x; };\nconst host = u => { try { return new URL(u).hostname.replace(/^www\\./, ''); } catch (e) { return ''; } };\nfunction rows(box, l, fav) {\n  box.replaceChildren(...(l.length ? l.map(o => { const r = el('div', 'rw'), b = el('button', '', o.t); b.append(el('small', '', host(o.u))); b.onclick = () => go(o.u); r.append(b); if (fav) { const x = el('button', 'x', '\u2715'); x.setAttribute('aria-label', o.t + ' favorisini sil'); x.onclick = () => send({ c: 'unfav', u: o.u }); r.append(x); } return r; }) : [el('p', 'nt', 'Hen\xFCz yok')]));\n}\nlet goT;\nfunction go(u) {\n  clearTimeout(goT); goT = setTimeout(() => { if (s && !s.going && $('ls').textContent === 'A\xE7\u0131l\u0131yor\u2026') { $('ls').firstChild.textContent = 'TV yan\u0131t vermiyor. TV Taray\u0131c\u0131\\'y\u0131 kapat\u0131p a\xE7\u0131n.'; } }, 6000);\n  send({ c: 'go', u }); view('sec'); $('ls').replaceChildren(el('p', 'nt', 'A\xE7\u0131l\u0131yor\u2026')); }\nlet find = false;\n// Sitede sonu\xE7 \xE7\u0131kmad\u0131ysa: bu sayfadakilerden e\u015Fle\u015Fenler ve Google\nfunction noRes(t) {\n  find = false;\n  const n = x => x.toLocaleLowerCase('tr'), k = n(t).split(/\\s+/).filter(x => x.length > 2), hit = list ? list.items.filter(o => k.some(x => n(o.t).includes(x))).slice(0, 12) : [];\n  const b = el('div', 'rows'), g = el('button', '', 'Google\\'da ara: ' + t);\n  g.onclick = () => go('https://www.google.com/search?q=' + encodeURIComponent('site:' + host(s.url) + ' ' + t));\n  hit.forEach(o => { const r = el('button', '', o.t); r.onclick = () => go(o.u); b.append(r); }); b.append(g);\n  $('ls').prepend(el('h2', '', hit.length ? 'Bu sayfada bulunanlar' : 'Sitede sonu\xE7 \xE7\u0131kmad\u0131'), el('p', 'nt', 'Yaln\u0131zca dizinin ad\u0131n\u0131 yazmay\u0131 deneyin.'), b); $('sec').scrollTop = 0;\n}\nlet sig = '';\nfunction draw() {\n  $('ti').textContent = !s.on ? 'TV\\'de TV Taray\u0131c\u0131\\'y\u0131 a\xE7\u0131n' : s.home ? 'Ana sayfa' : s.title || host(s.url);\n  $('ss').textContent = s.home ? '' : host(s.url) + (s.loading ? ', y\xFCkleniyor' : '');\n  const g = JSON.stringify([s.recent, s.favs]); if (g !== sig) { sig = g; rows($('rc'), s.recent, false); rows($('fv'), s.favs, true); }\n  $('wy').textContent = $('w2').textContent = s.why; $('ot').textContent = s.free ? 'Normal yola d\xF6n' : 'Ba\u015Fka yolla dene'; $('vr').textContent = 'S\xFCr\xFCm ' + s.ver + (s.upd ? ', yeni s\xFCr\xFCm ' + s.upd + ' haz\u0131r' : '');\n  $('sh').textContent = s.shown ? 'Sade g\xF6r\xFCn\xFCme d\xF6n' : 'Sayfay\u0131 TV\\'de g\xF6ster'; $('sh').hidden = s.home || s.raw;\n  $('rw').textContent = s.raw ? 'Bu sitede sade g\xF6r\xFCn\xFCm\xFC ve reklam engelini a\xE7' : 'Bu siteye hi\xE7 kar\u0131\u015Fma (reklamlar g\xF6r\xFCn\xFCr)'; $('rw').hidden = s.home;\n  $('cp').replaceChildren(...[1080, 720, 480, 360].map(n => { const b = el('button', '', n + 'p'); b.setAttribute('aria-pressed', s.cap === n); b.onclick = () => send({ c: 'cap', v: n }); return b; }));\n  const v = s.v; $('sb').hidden = !v || !v.subs.length;\n  if (v) $('sl').replaceChildren(...['Kapal\u0131'].concat(v.subs).map((t, i) => { const b = el('button', '', t); b.setAttribute('aria-pressed', v.on === i - 1); b.onclick = () => send({ c: 'sub', on: i - 1 }); return b; }));\n  if (s.going) { if (!$('gg')) { const p = el('p', 'nt'); p.id = 'gg'; $('ls').replaceChildren(p); } $('gg').textContent = 'A\xE7\u0131l\u0131yor\u2026'; } else if (!list || $('gg')) drawList();\n  tick();\n}\nfunction tick() {\n  if (!s) return;\n  const v = s.v, d = (Date.now() - at) / 1000, f = $('fs'); if (s.going && $('gg')) $('gg').textContent = 'A\xE7\u0131l\u0131yor, ' + Math.round(s.going + d) + ' sn'; let t = '', bad = false;\n  $('ft').textContent = s.home ? 'A\xE7\u0131k bir film yok' : s.title || host(s.url);\n  if (s.ad) t = 'Reklam sessiz oynuyor, \"ge\xE7\" \xE7\u0131k\u0131nca ge\xE7ilecek';\n  else if (v && v.e) { bad = true; t = v.e === 3 ? 'TV bu g\xF6r\xFCnt\xFCy\xFC \xE7\xF6zemedi. A\u015Fa\u011F\u0131dan daha d\xFC\u015F\xFCk bir kalite se\xE7in.' : 'Oynat\u0131c\u0131 hata verdi (' + v.e + '). Sa\u011F \xFCstten yenileyin.'; }\n  else if (v && v.fill) t = 'Donmas\u0131n diye biriktiriyor: ' + v.a + ' / ' + v.fill + ' sn. ' + (v.slow === 'yetmez' ? 'Video izleme h\u0131z\u0131ndan yava\u015F iniyor, kaliteyi d\xFC\u015F\xFCr\xFCn' : 'Beklemeden s\xFCrmek i\xE7in Oynat');\n  else if (v && v.w) t = 'Video iniyor, ' + Math.round(v.wait + d) + ' sn oldu' + (v.wait + d > 25 ? '. Kaliteyi d\xFC\u015F\xFCrmek yard\u0131mc\u0131 olur' : '');\n  else if (v) t = (v.p ? 'Duraklat\u0131ld\u0131' : 'Oynuyor') + (v.h ? ', ' + v.h + 'p' : '') + (v.p ? '' : ', ' + v.a + ' sn haz\u0131r') + (v.drop > 10 || v.slow === 'tv' ? ', TV zorlan\u0131yor' : v.slow ? ', site yava\u015F g\xF6nderiyor' : '');\n  else if (s.stage) { const n = Math.round(s.since + d); t = 'Oynat\u0131c\u0131 bekliyor, ' + n + ' sn. ' + (n < 20 ? 'Ba\u015Flamazsa Oynat\\'a dokunun' : 'Oynat\\'a dokunun, olmazsa Ba\u015Fka yolla dene'); }\n  else if (!s.home) t = 'Bu sayfada oynat\u0131c\u0131 yok, Se\xE7 b\xF6l\xFCm\xFCnden b\xF6l\xFCm se\xE7in';\n  $('cn').textContent = v && v.lv.length < 2 && v.c > 5 ? 'Bu videonun kalite se\xE7ene\u011Fi bulunamad\u0131, d\xFC\u011Fmeler etkilemeyebilir.' : 'Donuyorsa d\xFC\u015F\xFCr\xFCn. Film kald\u0131\u011F\u0131 yerden a\xE7\u0131l\u0131r.';\n  $('np').hidden = !s.play || !!(v && v.c > 5 && !v.w && !v.e && !v.slow);\n  f.textContent = t; f.className = bad ? 'er' : '';\n  $('pp').textContent = v && !v.p ? 'Durdur' : 'Oynat';\n  const c = v ? v.c + (v.p || v.w ? 0 : d * v.r) : 0;\n  if (!drag) { $('sk').max = v && v.d || 100; $('sk').value = c; $('sk').disabled = !v || !v.d; $('t1').textContent = time(c); } $('t2').textContent = time(v && v.d);\n}\nsetInterval(() => { if ((now === 'film' || now === 'sec') && !document.hidden) tick(); }, 1000);\n$('sk').oninput = () => { drag = true; $('t1').textContent = time($('sk').value); };\n$('sk').onchange = () => { drag = false; send({ c: 'media', a: '@' + Math.round($('sk').value) }); };\nfunction drawList() {\n  const b = $('ls'); $('sf').hidden = !list || !list.find; $('nx').hidden = !list || !list.next;\n  if (!list) return b.replaceChildren(el('p', 'nt', !s || s.home ? '\xD6nce ana sayfadan bir site a\xE7\u0131n.' : 'Sayfa y\xFCkleniyor\u2026'));\n  const out = [], wb = el('button', 'bt', 'Bu sayfay\u0131 TV\\'de oynat'); wb.style.width = '100%'; wb.onclick = () => { send({ c: 'watch' }); toast('TV\\'de a\xE7\u0131l\u0131yor'); }; if (s && s.text && /^https?:\\/\\/[^\\/]+\\/[^?]/.test(s.url)) out.push(wb);\n  const push = (h, cls, l, f) => { if (h) out.push(el('h2', '', h)); const g = el('div', cls); g.append(...l.map(f)); out.push(g); };\n  const own = list.items.filter(o => o.i && !o.f), rest = list.items.filter(o => !o.i && !o.f), hits = list.items.filter(o => o.f), by = new Map();\n  own.forEach(o => { const k = o.h || ''; if (!by.has(k)) by.set(k, []); by.get(k).push(o); });\n  const row = o => { const r = el('button', '', o.t); if (o.s) r.append(el('small', '', o.s)); r.onclick = () => go(o.u); return r; };\n  if (hits.length) push('Arama sonu\xE7lar\u0131', 'rows', hits, row);\n  by.forEach((l, h) => push(h, 'cards', l, o => {\n    const c = el('button'), i = el('img'); i.loading = 'lazy'; i.referrerPolicy = 'no-referrer'; i.alt = ''; i.onerror = () => i.style.visibility = 'hidden'; if (/^https?:/.test(o.i)) i.src = o.i;\n    c.append(i, el('b', '', o.t)); if (o.s) c.append(el('small', '', o.s)); c.onclick = () => go(o.u); return c;\n  }));\n  if (rest.length) push(own.length ? 'Di\u011Fer ba\u011Flant\u0131lar' : '', 'rows', rest, row);\n  if (!list.items.length) out.push(el('p', 'nt', 'Bu sayfada ba\u011Flant\u0131 bulunamad\u0131. Sayfa b\xF6l\xFCm\xFCnden imle\xE7le devam edin.'));\n  b.replaceChildren(...out); if (drawList.u !== listU) { drawList.u = listU; $('sec').scrollTop = 0; }\n}\nall('nav button').forEach(b => b.onclick = () => { view(b.dataset.v); if (b.dataset.v === 'sec') send({ c: 'list' }); });\nall('[data-c]').forEach(b => b.onclick = () => { send({ c: b.dataset.c }); if (b.dataset.c === 'why') $('wy').textContent = $('w2').textContent = '\xD6l\xE7\xFCl\xFCyor\u2026'; });\nall('[data-a]').forEach(b => b.onclick = () => send({ c: 'media', a: b.dataset.a }));\nall('[data-k]').forEach(b => b.onclick = () => send({ c: 'tv', k: b.dataset.k }));\nall('[data-z]').forEach(b => b.onclick = () => send({ c: 'sub', size: s.sub + Number(b.dataset.z) }));\n$('off').onclick = () => { if (confirm('TV kapat\u0131ls\u0131n m\u0131?')) send({ c: 'tv', k: 'off' }); };\n$('sh').onclick = () => send({ c: 'show', on: !s.shown }); $('rw').onclick = () => send({ c: 'raw' });\n$('af').onsubmit = e => { e.preventDefault(); const u = $('u').value.trim(); if (!u) return; $('u').blur(); $('u').value = ''; go(u); };\n$('sf').onsubmit = e => { e.preventDefault(); const t = $('q').value.trim(); if (!t) return; $('q').blur(); find = true; $('q').value = ''; send({ c: 'find', t }); toast('Aran\u0131yor: ' + t); };\n$('kf').onsubmit = e => { e.preventDefault(); send({ c: 'text', s: $('kt').value, enter: 1 }); $('kt').value = ''; };\n$('gf').onsubmit = e => { e.preventDefault(); code = $('g').value.trim().toLowerCase(); put('code', code); denied = false; const o = w; w = null; if (o) o.close(); open(); };\n// Dokunmatik alan: hareketler birle\u015Ftirilip saniyede en \xE7ok 30 kez yollan\u0131r\nlet px = 0, py = 0, mx = 0, my = 0, sy = 0, moved = 0, two = false, mt = null;\nconst mid = t => [...t].reduce((a, x) => [a[0] + x.clientX / t.length, a[1] + x.clientY / t.length], [0, 0]);\nconst out = () => { mt = null; if (mx || my) send({ c: 'move', x: mx, y: my }); if (sy) send({ c: 'scroll', y: sy }); mx = my = sy = 0; };\n$('pad').addEventListener('touchstart', e => { e.preventDefault(); [px, py] = mid(e.touches); if (e.touches.length === 1) { moved = 0; two = false; } else two = true; }, { passive: false });\n$('pad').addEventListener('touchmove', e => { e.preventDefault(); const [x, y] = mid(e.touches), dx = x - px, dy = y - py; px = x; py = y; moved += Math.abs(dx) + Math.abs(dy); if (two) sy -= dy * 4; else { const k = 2 + Math.min(3, Math.hypot(dx, dy) / 8); mx += dx * k; my += dy * k; } if (!mt) mt = setTimeout(out, 33); }, { passive: false });\n$('pad').addEventListener('touchend', e => { e.preventDefault(); if (e.touches.length) { [px, py] = mid(e.touches); return; } if (moved < 8 && !two) send({ c: 'tap' }); }, { passive: false });\nview('ana'); open();\n</script></body></html>\n";
  }
});

// src/home.html
var require_home = __commonJS({
  "src/home.html"(exports2, module2) {
    module2.exports = "<!DOCTYPE html>\n<html lang=\"tr\"><head><meta charset=\"utf-8\"><title>Ana sayfa</title>\n<style>\n*{box-sizing:border-box}body{margin:0;height:100vh;background:#0d1615;color:#eef5f1;font-family:sans-serif;display:flex;overflow:hidden}\nmain{flex:1;padding:8vh 5vw 5vh;display:flex;flex-direction:column}\n#c{font-size:11vh;line-height:1;font-weight:300;letter-spacing:-.02em}#dt{font-size:2.8vh;color:#9db3ab;margin:1.4vh 0 5vh}\ninput{width:100%;font:inherit;font-size:3vh;padding:2.5vh 2vw;border:0;border-radius:5vh;background:#172422;color:#fff;outline:0}input:focus{background:#22332f;box-shadow:0 0 0 .4vh #f2b544}input::placeholder{color:#9db3ab}\n.g{display:flex;flex-wrap:wrap;margin:5vh -1vw 0 -2.2vw;max-height:42vh;overflow:hidden}\n.g a{width:9.400vw;margin:0 .6vw 3vh;padding:1.4vh 0;border-radius:2.4vh;color:#eef5f1;text-decoration:none;text-align:center}.g a:hover{background:#eef5f1;color:#0d1615}\n.g b{display:block;width:11vh;height:11vh;line-height:11vh;margin:0 auto;border-radius:3vh;font-size:5vh;color:#fff}.g span{display:block;margin-top:1.4vh;padding:0 .6vw;font-size:2.1vh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\nfooter{margin-top:auto;font-size:2vh;color:#9db3ab}\naside{width:27vw;margin:5vh 3vw 5vh 0;border-radius:4vh;background:#eef5f1;color:#0d1615;padding:4vh 2.4vw;display:flex;flex-direction:column;justify-content:center}\naside h1{font-size:3.2vh;line-height:1.25;margin:0 0 2vh}aside svg{width:100%;max-height:42vh;display:block}aside p{font-size:2.2vh;line-height:1.55;margin:2.4vh 0 0}aside strong{font-size:2.8vh}\n#ok{display:none;margin:5vh 4vw 0 0;font-size:2.2vh;color:#9db3ab;white-space:nowrap}#ok i{display:inline-block;width:1.4vh;height:1.4vh;border-radius:50%;background:#f2b544;margin-right:.6vw}\n#ok button{font:inherit;color:#eef5f1;background:#172422;border:0;border-radius:3vh;padding:1.2vh 1.2vw;margin-left:1vw}#ok button:hover{background:#eef5f1;color:#0d1615}\n.on aside{display:none}.on #ok{display:block}\n</style></head><body class=\"%%CLS%%\">\n<main><div id=\"c\">&nbsp;</div><div id=\"dt\">&nbsp;</div><form id=\"f\"><input id=\"q\" placeholder=\"Adres yaz\u0131n veya aray\u0131n\" autocomplete=\"off\"></form>\n<div class=\"g\">%%TILES%%</div><footer>Kumandada ye\u015Fil: ana sayfa, sar\u0131: telefon kodu</footer></main>\n<div id=\"ok\"><i></i>Telefon ba\u011Fl\u0131<button onclick=\"document.body.className=''\">QR kodu g\xF6ster</button></div>\n<aside><h1>Telefonla kontrol etmek i\xE7in okutun</h1>%%QR%%<p>veya telefonda a\xE7\u0131n:<br><strong>%%ADDR%%</strong><br>Kod: <strong>%%CODE%%</strong></p></aside>\n<script>\nvar D = ['Pazar', 'Pazartesi', 'Sal\u0131', '\xC7ar\u015Famba', 'Per\u015Fembe', 'Cuma', 'Cumartesi'], M = ['Ocak', '\u015Eubat', 'Mart', 'Nisan', 'May\u0131s', 'Haziran', 'Temmuz', 'A\u011Fustos', 'Eyl\xFCl', 'Ekim', 'Kas\u0131m', 'Aral\u0131k'];\nfunction p(n) { return (n < 10 ? '0' : '') + n; }\n(function tick() {\n  var d = new Date();\n  document.getElementById('c').textContent = p(d.getHours()) + ':' + p(d.getMinutes());\n  document.getElementById('dt').textContent = d.getDate() + ' ' + M[d.getMonth()] + ' ' + D[d.getDay()];\n  setTimeout(tick, 60000 - d % 60000 + 50);\n})();\ndocument.getElementById('f').onsubmit = function (e) {\n  e.preventDefault();\n  var s = document.getElementById('q').value.trim();\n  if (!s) return;\n  location.href = /^https?:\\/\\//i.test(s) ? s : /^[^\\s\\/]+\\.[^\\s\\/.]{2,}(\\/\\S*)?$/.test(s) ? 'https://' + s : 'https://www.google.com/search?q=' + encodeURIComponent(s);\n};\n</script></body></html>\n";
  }
});

// src/hosts.txt
var require_hosts = __commonJS({
  "src/hosts.txt"(exports2, module2) {
    module2.exports = "doubleclick.net\ngooglesyndication.com\ngoogleadservices.com\ngoogletagservices.com\ngoogletagmanager.com\ngoogle-analytics.com\nadservice.google.com\nadservice.google.com.tr\n2mdn.net\napp-measurement.com\namazon-adsystem.com\nadnxs.com\nadnxs-simple.com\nadsrvr.org\nadform.net\nadformdsp.net\ncriteo.com\ncriteo.net\ntaboola.com\ntaboolasyndication.com\noutbrain.com\noutbrainimg.com\nrubiconproject.com\npubmatic.com\nopenx.net\ncasalemedia.com\nindexww.com\nsmartadserver.com\nsascdn.com\nbidswitch.net\nlijit.com\nsovrn.com\nsharethrough.com\ntriplelift.com\n3lift.com\n33across.com\nyieldmo.com\nyieldlab.net\nteads.tv\ngumgum.com\nmedia.net\ncontextweb.com\nadvertising.com\nadtechus.com\nadcolony.com\napplovin.com\nunityads.unity3d.com\ninmobi.com\nmoatads.com\nadsafeprotected.com\ndoubleverify.com\nscorecardresearch.com\nquantserve.com\nquantcount.com\nchartbeat.com\nchartbeat.net\nhotjar.com\nhotjar.io\nmouseflow.com\nfullstory.com\nclarity.ms\nbat.bing.com\nads.yahoo.com\nanalytics.yahoo.com\nads.linkedin.com\nads.pinterest.com\nads.twitter.com\nstatic.ads-twitter.com\nanalytics.tiktok.com\nads.tiktok.com\nconnect.facebook.net\nan.facebook.com\nmc.yandex.ru\nan.yandex.ru\nyandexadexchange.net\nadfox.ru\nbluekai.com\ndemdex.net\neveresttech.net\nkrxd.net\nexelator.com\nagkn.com\nrlcdn.com\ncrwdcntrl.net\ntapad.com\nmathtag.com\nturn.com\nserving-sys.com\nflashtalking.com\nsizmek.com\ninnovid.com\nspotxchange.com\nspotx.tv\nspringserve.com\ntremorhub.com\nadsymptotic.com\nadroll.com\nbidr.io\nmgid.com\nrevcontent.com\nzemanta.com\nnativo.com\nconnatix.com\nprimis.tech\nvidoomy.com\nseedtag.com\nogury.com\nsmaato.net\nstickyadstv.com\nemxdgt.com\nonetag-sys.com\nid5-sync.com\nadkernel.com\nadhese.com\nadmixer.net\nadman.gr\nbuysellads.com\ncarbonads.net\nservedby-buysellads.com\npropellerads.com\npropellerclick.com\npopads.net\npopcash.net\npopunder.net\npopmyads.com\nonclickads.net\nonclkds.com\nonclicka.com\nadsterra.com\nadsterratech.com\nhighperformanceformat.com\neffectivegatecpm.com\nprofitabledisplaynetwork.com\nhilltopads.net\nhilltopads.com\nexoclick.com\nexosrv.com\nexdynsrv.com\nrealsrv.com\nmagsrv.com\njuicyads.com\ntrafficjunky.net\ntrafficstars.com\ntsyndicate.com\nclickadu.com\nclickaine.com\nadcash.com\nacscdn.com\na-ads.com\nad-maven.com\nbidvertiser.com\nrevenuehits.com\nadskeeper.com\nadskeeper.co.uk\npushwoosh.com\nonesignal.com\npushengage.com\nizooto.com\nnotix.io\nmonetag.com\ncoinhive.com\nadmatic.com.tr\nadmatic.de\nadhood.com\nreklamstore.com\nreklamup.com\nreklam9.com\nvirgul.com\nmedyanet.net\ngemius.pl\ngemius.com\nhit.gemius.pl\nadocean.pl\nnetmera.com\nsegmentify.com\nrelateddigital.com\nvisilabs.net\nvisilabs.com\ninsider.com.tr\napi.useinsider.com\nadjust.com\nappsflyer.com\nbranch.io\nmixpanel.com\namplitude.com\nsegment.io\nnr-data.net\n";
  }
});

// src/service.js
var http = require("http");
var fs = require("fs");
var os = require("os");
var url = require("url");
var crypto = require("crypto");
var qrcode = require_qrcode();
var ws = require_ws();
var update = require_update();
var remote = require_rc();
var VER = require_package().version;
var REPO = "vicextt/tv-tarayici";
var pageScript = require_page();
var pairScript = require_pair();
var phoneHtml = require_phone();
var homeHtml = require_home();
var HOSTS = require_hosts().split(/\s+/).filter(Boolean);
var PORT = 8790;
var HOME = "http://127.0.0.1:" + PORT + "/home";
var FILE = "/home/owner/share/tvTarayici.json";
var K = "_" + crypto.randomBytes(8).toString("hex");
var SECRET = crypto.randomBytes(16).toString("hex");
function newCode() {
  var abc = "abcdefghjkmnpqrstuvwxyz23456789", r = crypto.randomBytes(8), s = "";
  for (var i = 0; i < 8; i++) s += abc[r[i] % abc.length];
  return s;
}
var cfg = {
  code: newCode(),
  block: [],
  recent: [],
  raw: [],
  free: [],
  cap: 720,
  subSize: 100,
  tvKey: "",
  favs: [{ t: "Google", u: "https://www.google.com/" }, { t: "Vikipedi", u: "https://tr.wikipedia.org/" }]
};
try {
  saved = JSON.parse(fs.readFileSync(FILE, "utf8"));
  Object.keys(cfg).forEach(function(k) {
    if (typeof saved[k] === typeof cfg[k]) cfg[k] = saved[k];
  });
} catch (e) {
}
var saved;
function save() {
  try {
    fs.writeFileSync(FILE, JSON.stringify(cfg));
  } catch (e) {
    console.log("Ayar kaydedilemedi: " + e.message);
  }
}
save();
var active = false;
var conn = null;
var busy = false;
var lastError = "";
var seq = 0;
var waits = {};
var contexts = {};
var scriptId = null;
var mainFrame = null;
var view = { w: 1920, h: 1080 };
var pos = { x: 960, y: 540 };
var ua = "";
var netOn = false;
var netT = null;
var st = { url: "", title: "", loading: false, typing: false, stage: false, ad: false, v: null, ctx: 0, list: null };
function cdp(method, params, cb) {
  if (!conn) {
    if (cb) cb(new Error("ba\u011Fl\u0131 de\u011Fil"));
    return;
  }
  var id = ++seq;
  if (cb) waits[id] = cb;
  conn.send(JSON.stringify({ id, method, params: params || {} }));
}
function page(expr, cb) {
  cdp("Runtime.evaluate", { expression: expr, returnByValue: true }, cb);
}
function call(fn, args) {
  page("window." + K + "&&" + K + "." + fn + "(" + args.map(function(a) {
    return JSON.stringify(a);
  }).join(",") + ")");
}
function candidates() {
  var seen = {}, out = [];
  (process._getActiveHandles ? process._getActiveHandles() : []).forEach(function(h) {
    if (!h || !h.remotePort || !h.remoteAddress || h.localPort === PORT || h.localPort === 8081 || h.remotePort === 8001 || h.remotePort === 8002) return;
    var ip = h.remoteAddress.replace(/^::ffff:/, ""), key2 = ip + ":" + h.remotePort;
    if (h.remotePort === 443 || h.remotePort === 26101 || seen[key2]) return;
    seen[key2] = 1;
    out.push({ ip, port: h.remotePort });
  });
  return out;
}
function targets(c, cb) {
  var done = false;
  function fin(r) {
    if (!done) {
      done = true;
      cb(r);
    }
  }
  var rq = http.get({ host: c.ip, port: c.port, path: "/json", agent: false }, function(res) {
    var s = "";
    res.setEncoding("utf8");
    res.on("data", function(d) {
      s += d;
      if (s.length > 1e6) rq.abort();
    });
    res.on("end", function() {
      try {
        var j = JSON.parse(s);
        fin(Array.isArray(j) ? j : null);
      } catch (e) {
        fin(null);
      }
    });
  });
  rq.on("error", function() {
    fin(null);
  });
  rq.setTimeout(1500, function() {
    rq.abort();
    fin(null);
  });
}
function attach() {
  if (conn || busy || !active) return;
  busy = true;
  var list = candidates();
  if (!list.length) lastError = "Taray\u0131c\u0131 kap\u0131s\u0131 bulunamad\u0131";
  (function next() {
    var c = list.shift();
    if (!c) {
      busy = false;
      return;
    }
    targets(c, function(all) {
      var pages = (all || []).filter(function(t) {
        return t.type === "page" || t.type === "webview" || !t.type;
      });
      var ours = pages.filter(function(t) {
        return /:8081\/module\/|127\.0\.0\.1:8790/.test(t.url || "");
      })[0];
      if (!ours) {
        if (pages.length) lastError = "Uygulama penceresi bulunamad\u0131";
        return next();
      }
      if (!ours.webSocketDebuggerUrl) {
        lastError = "Pencereye ikinci ba\u011Flant\u0131ya izin verilmedi";
        return next();
      }
      var path = url.parse(ours.webSocketDebuggerUrl).path;
      ws.connect("ws://" + c.ip + ":" + c.port + path, function(err, w) {
        busy = false;
        if (err) {
          lastError = "Ba\u011Flant\u0131 kurulamad\u0131: " + err.message;
          return;
        }
        start(w);
      });
    });
  })();
}
function start(w) {
  trail = [];
  base = "";
  finding = "";
  st.text = false;
  conn = w;
  lastError = "";
  contexts = {};
  waits = {};
  scriptId = null;
  putting = false;
  putAgain = null;
  mainFrame = null;
  netOn = false;
  w.onmessage = function(s) {
    if (s.lastIndexOf('{"method":"Network.', 0) === 0 && (!film() || s.length > 6e4 || !/^{"method":"Network\.(requestWillBeSent|responseReceived|loadingFinished|loadingFailed)"/.test(s))) return;
    var m;
    try {
      m = JSON.parse(s);
    } catch (e) {
      return;
    }
    if (m.id) {
      var f = waits[m.id];
      delete waits[m.id];
      if (f) f(m.error ? new Error(m.error.message) : null, m.result);
      return;
    }
    if (events[m.method]) events[m.method](m.params);
  };
  w.onclose = function() {
    if (conn !== w) return;
    conn = null;
    active = false;
    moving = dirty = false;
    push();
  };
  cdp("Page.enable");
  cdp("Runtime.enable");
  page("navigator.userAgent", function(e, r) {
    var v = /Chrome\/([\d.]+)/.exec(r && r.result ? String(r.result.value) : "");
    ua = v ? "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/" + v[1] + " Safari/537.36" : "";
    net(true);
    install(function() {
      cdp("Page.navigate", { url: HOME });
    });
    setTimeout(function() {
      look(false);
    }, 1500);
  });
}
var putting = false;
var putAgain = null;
function install(cb) {
  if (putting) {
    putAgain = putAgain || [];
    if (cb) putAgain.push(cb);
    return;
  }
  putting = true;
  if (scriptId) cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptId });
  var w = conn, opt = { raw: cfg.raw, q: cfg.cap, sub: cfg.subSize, free: !!free, phone: phones.length > 0 };
  cdp("Page.addScriptToEvaluateOnNewDocument", { source: "(" + pageScript.toString() + ")(" + [K, SECRET, opt].map(function(x) {
    return JSON.stringify(x);
  }).join(",") + ")" }, function(e, r) {
    if (conn !== w) return;
    if (e) lastError = "Betik eklenemedi: " + e.message;
    scriptId = r && r.identifier;
    putting = false;
    if (cb) cb();
    var again = putAgain;
    putAgain = null;
    if (again) install(function() {
      again.forEach(function(f) {
        f();
      });
    });
  });
}
function hostOf(u) {
  return (url.parse(u || "").hostname || "").replace(/^www\./, "");
}
function root(h) {
  return h.split(".").slice(/\.(com|net|org|gov|edu|co|gen|bel|web|info|tv)\.[a-z]{2}$/.test(h) ? -3 : -2).join(".");
}
function isRaw(u) {
  return cfg.raw.indexOf(hostOf(u)) >= 0;
}
function net(on) {
  clearTimeout(netT);
  if (!conn || netOn === on) {
    return;
  }
  netOn = on;
  if (!on) return cdp("Network.disable");
  cdp("Network.enable", { maxTotalBufferSize: 1, maxResourceBufferSize: 1 });
  if (ua) cdp("Network.setUserAgentOverride", { userAgent: ua });
  blockFor(st.url);
}
function blockFor(u) {
  var l = [];
  if (!isRaw(u) && !(free && root(hostOf(u)) === free)) HOSTS.concat(cfg.block).forEach(function(d) {
    l.push("*://" + d + "/*", "*://*." + d + "/*");
  });
  cdp("Network.setBlockedURLs", { urls: l });
}
function inList(u) {
  var h = hostOf(u);
  return HOSTS.concat(cfg.block).some(function(d) {
    return h === d || h.slice(-d.length - 1) === "." + d;
  });
}
var events = {
  "Runtime.executionContextCreated": function(p) {
    var a = p.context.auxData || {};
    if (a.isDefault === false || !a.frameId) return;
    contexts[p.context.id] = a.frameId;
    if (playPage()) cdp("Runtime.evaluate", { expression: "1", contextId: p.context.id, userGesture: true });
  },
  "Network.requestWillBeSent": function(p) {
    var q = nets[p.requestId] = { u: p.request.url, t: Date.now() };
    order.push(p.requestId);
    if (order.length > 400) delete nets[order.shift()];
    if (/^(data|blob):/.test(q.u)) q.ok = true;
  },
  "Network.responseReceived": function(p) {
    var q = nets[p.requestId];
    if (q) {
      q.s = p.response.status;
      q.at = Date.now();
    }
  },
  "Network.loadingFinished": function(p) {
    var q = nets[p.requestId];
    if (q) q.ok = true;
  },
  "Network.loadingFailed": function(p) {
    var q = nets[p.requestId];
    if (q && !p.canceled || q && p.blockedReason) q.bad = p.blockedReason ? "engellendi" : String(p.errorText || "hata").replace("net::ERR_", "");
    else if (q) q.ok = true;
  },
  "Runtime.exceptionThrown": function(p) {
    if (!film() || errs.length > 5) return;
    var d = p.exceptionDetails || {}, x = d.exception && d.exception.description || d.text || "";
    errs.push(String(x).split("\n")[0].slice(0, 140) + " (" + brief(d.url || "") + ":" + d.lineNumber + ")");
  },
  "Runtime.executionContextDestroyed": function(p) {
    delete contexts[p.executionContextId];
  },
  "Runtime.executionContextsCleared": function() {
    contexts = {};
  },
  "Runtime.consoleAPICalled": function(p) {
    if (p.args.length !== 2 || p.args[0].value !== SECRET) return;
    var m;
    try {
      m = JSON.parse(p.args[1].value);
    } catch (e) {
      return;
    }
    if (said[m.t]) said[m.t](m, p.executionContextId);
  },
  "Page.frameNavigated": function(p) {
    if (p.frame.parentId) return;
    if (/^https?:\/\/[^\/]+\/robots\.txt$/.test(p.frame.url) && !isRaw(p.frame.url)) return landed(p.frame);
    if (going && going.read && p.frame.url !== HOME) {
      var want = going.u;
      heavy[hostOf(want)] = 1;
      return full(want);
    }
    var top = trail[trail.length - 1];
    if (going && top && top.u === going.u && !p.frame.unreachableUrl && /^https?:/.test(p.frame.url)) top.u = p.frame.url;
    st.text = false;
    base = "";
    if (going && going.next && p.frame.url === HOME) {
      st.url = HOME;
      st.stage = false;
      st.v = null;
      st.list = null;
      setTimeout(going.next, 300);
      return;
    }
    going = null;
    var bad = p.frame.unreachableUrl || (/^chrome-error:/.test(p.frame.url) ? "x" : ""), was = st.url, film2 = st.stage || st.v;
    mainFrame = p.frame.id;
    if (bad) {
      if (inList(bad)) return back();
      st.loading = false;
      send({ toast: "Sayfa a\xE7\u0131lamad\u0131" });
      return push();
    }
    if (film2 && !isRaw(was) && Date.now() - meant > 15e3 && root(hostOf(p.frame.url)) !== root(hostOf(was)) && p.frame.url !== HOME) {
      meant = Date.now();
      send({ toast: hostOf(p.frame.url) + " reklam\u0131 kapat\u0131ld\u0131" });
      return cdp("Page.navigate", { url: was });
    }
    st.at = Date.now();
    st.url = p.frame.url;
    st.title = "";
    st.stage = false;
    st.ad = false;
    st.v = null;
    st.list = null;
    st.why = "";
    st.typing = false;
    st.auto = false;
    send({ list: null });
    net(true);
    blockFor(st.url);
    push();
  },
  "Page.navigatedWithinDocument": function(p) {
    if (p.frameId === mainFrame) {
      going = null;
      st.url = p.url;
      push();
      setTimeout(pull, 1200);
    }
  },
  "Page.frameStartedLoading": function(p) {
    if (p.frameId === mainFrame) {
      st.loading = true;
      push();
    }
  },
  "Page.frameStoppedLoading": function(p) {
    if (p.frameId === mainFrame) {
      st.loading = false;
      push();
    }
  },
  "Page.javascriptDialogOpening": function(p) {
    cdp("Page.handleJavaScriptDialog", { accept: p.type !== "confirm" && p.type !== "prompt" });
    if (p.type === "alert") send({ toast: "Site: " + String(p.message).slice(0, 200) });
  }
};
var nets = {};
var order = [];
var errs = [];
var free = "";
function playPage() {
  var t = trail[trail.length - 1];
  return !!(t && t.play && !st.text && st.url !== HOME);
}
function film() {
  return playPage() && !(st.v && st.v.c > 1);
}
function forget() {
  nets = {};
  order = [];
  errs = [];
}
function brief(u) {
  var x = url.parse(String(u));
  return (x.hostname || "") + "/" + String(x.pathname || "").split("/").pop().slice(-28);
}
function trace() {
  var now = Date.now(), wait = [], bad = [], l = order.map(function(i) {
    return nets[i];
  }).filter(Boolean);
  l.forEach(function(q) {
    if (q.bad || q.s >= 400) bad.push(brief(q.u) + " " + (q.bad || q.s));
    else if (!q.ok && now - q.t > 2500) wait.push(brief(q.u) + " " + Math.round((now - q.t) / 1e3) + " sn" + (q.s ? ", iniyor" : ", yan\u0131t yok"));
  });
  return ["\u0130STEK " + l.length + (free ? ", engelsiz deneme" : "")].concat(wait.length ? "BEKLEYEN " + wait.slice(-6).join(" | ") : "BEKLEYEN yok", bad.length ? "OLMAYAN " + bad.slice(-8).join(" | ") : [], errs.length ? "BET\u0130K HATASI " + errs.slice(0, 3).join(" | ") : [], "SON " + l.slice(-5).map(function(q) {
    return brief(q.u);
  }).join(" | "));
}
var said = {
  ready: function(m) {
    view.w = m.w || view.w;
    view.h = m.h || view.h;
    if (st.text) return;
    if (st.shown && st.url !== HOME) call("show", []);
    if (finding && st.url !== HOME) {
      var t = finding;
      finding = "";
      setTimeout(function() {
        find(t);
      }, 1500);
    }
    st.title = String(m.title || "").slice(0, 200);
    if (st.url !== HOME) {
      remember();
      pull();
      clearTimeout(cutT);
      cutT = setTimeout(function() {
        if (st.loading && !st.stage && !st.shown && !going && st.list && phones.length && !isRaw(st.url) && !playPage()) cdp("Page.stopLoading");
      }, 12e3);
    }
    push();
  },
  stage: function(m) {
    st.stage = !!m.v;
    push();
  },
  ad: function(m) {
    st.ad = !!m.v;
    push();
  },
  popup: function() {
  },
  focus: function(m) {
    if (st.typing !== m.v) {
      st.typing = m.v;
      push();
    }
  },
  arrow: function(m) {
    if (st.stage && !st.shown) {
      if (m.x) media(m.x > 0 ? "10" : "-10");
      return;
    }
    if (!isRaw(st.url) && st.url !== HOME && !st.shown) return showPage(true);
    move(m.x * m.n, m.y * m.n, true);
  },
  ok: function() {
    if (st.text) return;
    if (st.stage && !st.shown) media("toggle");
    else click();
  },
  back: function() {
    if (st.url === HOME) return call("exit", []);
    back();
  },
  home: function() {
    go(HOME);
  },
  pair: function() {
    pair();
  },
  media: function(m) {
    media(m.a);
  },
  v: function(m, ctx) {
    var fresh = !st.v || !st.v.d;
    st.ctx = ctx;
    st.vAt = Date.now();
    if (!m.w || !st.v || !st.v.w) st.waitAt = Date.now();
    st.v = { c: Number(m.c) || 0, d: Number(m.d) || 0, p: !!m.p, w: !!m.w, r: Number(m.r) || 1, a: Number(m.a) || 0, h: Number(m.h) || 0, drop: Number(m.drop) || 0, e: Number(m.e) || 0, subs: (m.subs || []).map(String), on: m.on, lv: (m.lv || []).slice(0, 10), fill: Number(m.fill) || 0, slow: String(m.slow || "") };
    if (resume && resume.u === st.url && Math.abs(resume.d - st.v.d) < 5) {
      if (Date.now() - resume.t < 18e4 && st.v.c < resume.c - 5) inFilm('media("@' + resume.c + '")');
      resume = null;
    }
    if (fresh && st.v.p && st.v.c < 1 && !st.auto) {
      st.auto = true;
      setTimeout(function() {
        if (st.v && st.v.p) inFilm('media("play")');
      }, 800);
    }
    if (free && st.v.c > 5 && cfg.free.indexOf(free) < 0) {
      cfg.free.push(free);
      save();
    }
    clearTimeout(netT);
    if (!st.v.p && !st.v.w && st.v.c > 1) netT = setTimeout(function() {
      net(false);
    }, 5e3);
    push();
  }
};
var base = "";
var trail = [];
var heavy = {};
var finding = "";
var formUrl = "";
function direct(u) {
  var h = hostOf(u);
  return u === HOME || !phones.length || isRaw(u) || heavy[h] || /(^|\.)(google\.[a-z.]+|youtube\.com|youtu\.be)$/.test(h);
}
function origin(u) {
  return (/^https?:\/\/[^\/?#]+/i.exec(u) || [""])[0].toLowerCase();
}
function step(o) {
  var t = trail[trail.length - 1];
  if (t && t.u === o.u) trail.pop();
  trail.push(o);
  if (trail.length > 30) trail.shift();
}
function browse(u, o) {
  o = o || {};
  if (direct(u)) {
    step({ u });
    return full(u);
  }
  var id = { u, t: Date.now(), read: true, from: st.text && origin(st.url) === origin(u) ? st.url : "", term: o.term, cache: o.cache };
  if (base && base === origin(u)) {
    going = id;
    meant = Date.now();
    push();
    return o.cache ? shelve(o.cache) : fetchList(id);
  }
  full(origin(u) + "/robots.txt", id);
}
function landed(f) {
  mainFrame = f.id;
  base = origin(f.url);
  clearTimeout(goT);
  clearTimeout(cutT);
  st.text = true;
  st.stage = false;
  st.ad = false;
  st.v = null;
  st.typing = false;
  st.shown = false;
  st.why = "";
  var id = going;
  if (!id || !id.read) {
    var t = trail[trail.length - 1];
    if (t && t.list) return shelve(t);
    return go(HOME);
  }
  if (base !== origin(id.u)) id.u = base + id.u.slice(origin(id.u).length);
  if (id.cache) return shelve(id.cache);
  fetchList(id);
}
function fetchList(id) {
  clearTimeout(goT);
  goT = setTimeout(function() {
    fail();
  }, 18e3);
  function fail(play) {
    if (going !== id) return;
    clearTimeout(goT);
    step({ u: id.u, play: !!play });
    full(id.u);
  }
  cdp("Runtime.evaluate", { expression: "window." + K + ".read(" + JSON.stringify(id.u) + "," + JSON.stringify(id.from || "") + ")", returnByValue: true, awaitPromise: true }, function(e, r) {
    if (going !== id) return;
    var o = null;
    try {
      o = JSON.parse(r.result.value);
    } catch (x) {
    }
    if (!o || !o.list) {
      if (o && (o.code === 403 || o.code === 503)) heavy[hostOf(id.u)] = 1;
      if (id.term) return deepFind(id.term);
      return fail();
    }
    id.u = o.u;
    if (id.term) {
      var w = low(id.term).split(/\s+/).filter(function(x) {
        return x.length > 1;
      });
      if (!o.list.items.some(function(i) {
        return w.some(function(x) {
          return low(i.t).indexOf(x) >= 0;
        });
      })) return deepFind(id.term);
    }
    if (o.play) return fail(true);
    if (o.list.items.length < 6 && !id.term) return fail();
    var t = { u: o.u, title: o.title, form: o.form, list: JSON.stringify(o.list) };
    step(t);
    shelve(t);
  });
}
function low(s) {
  return String(s).replace(/İ/g, "i").replace(/I/g, "\u0131").toLowerCase().replace(/ı/g, "i");
}
function shelve(t) {
  clearTimeout(goT);
  going = null;
  st.text = true;
  st.loading = false;
  st.url = t.u;
  st.title = String(t.title || "").slice(0, 200);
  st.list = t.list;
  formUrl = t.form || "";
  remember();
  call("card", [st.title || hostOf(st.url)]);
  send({ list: JSON.parse(t.list), u: t.u });
  push();
}
function setFree(u, on) {
  var h = u === HOME ? "" : root(hostOf(u)), f = h && (on || cfg.free.indexOf(h) >= 0) ? h : "";
  if (f === free) return false;
  free = f;
  return true;
}
function deepFind(t) {
  var u = st.text ? st.url : base + "/";
  finding = t;
  trail.push({ u, play: true });
  full(u);
}
function find(t) {
  meant = Date.now();
  st.shown = false;
  if (st.text) {
    if (formUrl) browse(formUrl + encodeURIComponent(t), { term: t });
    else deepFind(t);
    return;
  }
  var before = st.list, at = st.url;
  setTimeout(function() {
    if (st.url === at && st.list === before && !going) send({ nores: t });
  }, 6500);
  page("window." + K + "&&" + K + ".find(" + JSON.stringify(t) + ")", function() {
    [1500, 4e3].forEach(function(n) {
      setTimeout(pull, n);
    });
  });
}
var cutT = null;
var meant = 0;
var resume = null;
var listT = null;
function pull() {
  if (st.text) return;
  clearTimeout(listT);
  listT = setTimeout(function() {
    var u = st.url;
    page("window." + K + "&&" + K + ".list&&" + K + ".list()", function(e, r) {
      var s = !e && r.result && r.result.value;
      if (!s || going || u !== st.url || s === st.list) return;
      st.list = s;
      send({ list: JSON.parse(s), u });
    });
  }, 300);
}
function remember() {
  if (!/^https?:/.test(st.url) || !st.title) return;
  cfg.recent = cfg.recent.filter(function(r) {
    return r.u !== st.url && r.t !== st.title;
  });
  cfg.recent.unshift({ t: st.title.slice(0, 120), u: st.url });
  cfg.recent = cfg.recent.slice(0, 12);
  clearTimeout(saveT);
  saveT = setTimeout(save, 3e3);
}
var saveT = null;
function paired() {
  if (st.url === HOME) page("document.body.className='" + (phones.length ? "on" : "") + "'");
}
var rcState = "";
var rc = remote({
  ip: lanIp,
  token: function() {
    return cfg.tvKey;
  },
  save: function(t) {
    cfg.tvKey = t;
    save();
  },
  status: function(s) {
    rcState = s;
    push();
    if (s === "bekle") send({ toast: "TV izin soruyor, kumandayla \u0130zin ver deyin" });
    else if (s === "izin" || s === "yok") send({ toast: "TV izin vermedi, ses d\xFC\u011Fmeleri videonun sesini de\u011Fi\u015Ftirir" });
  }
});
function inFilm(x, cb) {
  if (contexts[st.ctx]) cdp("Runtime.evaluate", { expression: "window." + K + "&&" + K + "." + x, contextId: st.ctx, userGesture: true, returnByValue: true }, cb);
  else if (cb) cb(new Error("yok"));
}
function media(a) {
  a = String(a);
  var ids = Object.keys(contexts).map(Number);
  if (contexts[st.ctx]) ids = [st.ctx].concat(ids.filter(function(i) {
    return i !== st.ctx;
  }));
  (function next() {
    var id = ids.shift();
    if (!id) {
      if (/^(play|toggle)$/.test(a) && st.stage) {
        pos.x = view.w / 2;
        pos.y = view.h / 2;
        press();
      } else send({ toast: "Video bulunamad\u0131" });
      return;
    }
    cdp("Runtime.evaluate", { expression: "!!window." + K + "&&" + K + ".media(" + JSON.stringify(a) + ")", contextId: id, userGesture: true, returnByValue: true }, function(e, r) {
      if (e || !r.result || r.result.value !== true) next();
    });
  })();
}
function showPage(on) {
  if (st.text) {
    if (on) {
      full(st.url);
      st.shown = true;
    }
    return;
  }
  st.shown = on;
  call(on ? "show" : "simple", []);
  push();
}
function norm(s) {
  s = String(s || "").trim().slice(0, 4e3);
  if (!s) return "";
  if (!/^https?:\/\//i.test(s)) s = /^[^\s\/]+\.[^\s\/.]{2,}(:\d+)?(\/\S*)?$/.test(s) ? "https://" + s : "https://www.google.com/search?q=" + encodeURIComponent(s);
  return s;
}
function go(s) {
  s = norm(s);
  if (!s) return;
  finding = "";
  if (s === HOME) {
    trail = [];
    return full(HOME);
  }
  browse(s);
}
function full(s, want) {
  forget();
  var turned = setFree(s, force);
  force = false;
  meant = Date.now();
  st.shown = false;
  net(true);
  blockFor(s);
  var from = st.url !== HOME && hostOf(s) === hostOf(st.url) ? st.url : void 0, id = going = want || { u: s, t: Date.now() };
  function open() {
    if (going !== id) return;
    clearTimeout(goT);
    cdp("Page.stopLoading");
    cdp("Page.navigate", { url: s, referrer: from }, function(e, r) {
      if (going !== id) return;
      if (want && r && r.errorText) {
        going = null;
        heavy[hostOf(want.u)] = 1;
        step({ u: want.u });
        return full(want.u);
      }
      if (e || r && r.errorText && r.errorText !== "net::ERR_ABORTED") {
        going = null;
        send({ toast: "Sayfa a\xE7\u0131lamad\u0131" });
        push();
      }
    });
    goT = setTimeout(function() {
      if (going !== id) return;
      if (want) {
        going = null;
        step({ u: want.u });
        return full(want.u);
      }
      going = null;
      send({ toast: "TV sayfay\u0131 a\xE7amad\u0131, yeniden deneyin" });
      st.list = null;
      pull();
      push();
    }, 25e3);
  }
  cdp("Runtime.terminateExecution");
  var asked = true;
  page("1", function() {
    if (asked) {
      asked = false;
      if (turned) install(open);
      else open();
    }
  });
  clearTimeout(goT);
  goT = setTimeout(function() {
    if (!asked || going !== id) return;
    asked = false;
    send({ toast: "Site TV'yi kilitledi, temiz pencerede a\xE7\u0131l\u0131yor" });
    id.next = function() {
      if (id.next) {
        id.next = null;
        if (turned) install(open);
        else open();
      }
    };
    cdp("Page.navigate", { url: HOME });
    goT = setTimeout(function() {
      if (id.next) id.next();
    }, 12e3);
  }, 3e3);
  push();
}
var going = null;
var goT = null;
var force = false;
function back() {
  finding = "";
  var top = trail[trail.length - 1];
  if (top && (top.u === st.url || top.play || st.text)) {
    trail.pop();
    while (trail.length && trail[trail.length - 1].play) trail.pop();
    var t = trail[trail.length - 1];
    if (!t) return full(HOME);
    return t.list && !direct(t.u) ? browse(t.u, { cache: t }) : full(t.u);
  }
  meant = Date.now();
  st.shown = false;
  net(true);
  cdp("Runtime.terminateExecution");
  page("1", function() {
  });
  cdp("Page.getNavigationHistory", {}, function(e, r) {
    if (e) return;
    var n = r.entries[r.currentIndex - 1];
    if (!n || /:8081\/module\//.test(n.url)) return cdp("Page.navigate", { url: HOME });
    cdp("Page.navigateToHistoryEntry", { entryId: n.id });
  });
}
function reload(keep) {
  if (st.text) return browse(st.url);
  meant = Date.now();
  net(true);
  if (keep && st.v && st.v.d && st.v.c > 5) resume = { u: st.url, c: vidNow().c, d: st.v.d, t: Date.now() };
  cdp("Runtime.terminateExecution");
  page("1", function() {
  });
  forget();
  cdp("Page.reload");
}
var moving = false;
var dirty = false;
var hoverAt = 0;
var hoverT = null;
function hover() {
  clearTimeout(hoverT);
  hoverT = null;
  hoverAt = Date.now();
  cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: Math.round(pos.x), y: Math.round(pos.y) });
}
function move(dx, dy, edge) {
  var ny = pos.y + dy;
  if (edge && (ny >= view.h - 2 && dy > 0 || ny <= 0 && dy < 0)) call("scroll", [pos.x, pos.y, dy * 5]);
  pos.x = Math.max(0, Math.min(view.w - 2, pos.x + dx));
  pos.y = Math.max(0, Math.min(view.h - 2, ny));
  dirty = true;
  flush();
}
function flush() {
  if (moving || !dirty || !conn) return;
  moving = true;
  dirty = false;
  var over = false, t = setTimeout(done, 400);
  function done() {
    if (over) return;
    over = true;
    clearTimeout(t);
    moving = false;
    flush();
  }
  page("window." + K + "&&" + K + ".cursor(" + Math.round(pos.x) + "," + Math.round(pos.y) + ")", done);
  if (Date.now() - hoverAt >= 150) hover();
  else if (!hoverT) hoverT = setTimeout(hover, 150);
}
function press() {
  hover();
  ["mousePressed", "mouseReleased"].forEach(function(t) {
    cdp("Input.dispatchMouseEvent", { type: t, x: Math.round(pos.x), y: Math.round(pos.y), button: "left", clickCount: 1 });
  });
}
function click() {
  meant = Date.now();
  call("cursor", [Math.round(pos.x), Math.round(pos.y)]);
  press();
  setTimeout(pull, 1500);
}
var KEYS = { Enter: 13, Backspace: 8, Escape: 27 };
function key(k) {
  var c = KEYS[k];
  if (!c) return;
  var o = { type: k === "Enter" ? "keyDown" : "rawKeyDown", key: k, code: k, windowsVirtualKeyCode: c, nativeVirtualKeyCode: c };
  if (k === "Enter") {
    o.text = "\r";
    meant = Date.now();
  }
  cdp("Input.dispatchKeyEvent", o);
  cdp("Input.dispatchKeyEvent", { type: "keyUp", key: k, code: k, windowsVirtualKeyCode: c, nativeVirtualKeyCode: c });
}
function num(v, lim) {
  v = Number(v) || 0;
  return Math.max(-lim, Math.min(lim, v));
}
function why() {
  var ids = Object.keys(contexts), out = [], left = ids.length, done = false;
  function fin() {
    if (done) return;
    done = true;
    st.why = ["S\xFCr\xFCm " + VER + ", " + Math.round(process.uptime() / 60) + " dk a\xE7\u0131k, " + Math.round(process.memoryUsage().rss / 1048576) + " MB, en \xE7ok " + cfg.cap + "p"].concat(st.v ? "Film: " + st.v.h + "p, " + st.v.a + " sn haz\u0131r, %" + st.v.drop + " kare atland\u0131" : [], out, playPage() ? trace() : []).join("\n").slice(0, 3500);
    push();
  }
  if (!left) return fin();
  setTimeout(fin, 6e3);
  ids.forEach(function(id) {
    cdp("Runtime.evaluate", { expression: "window." + K + "&&" + K + ".why()", contextId: Number(id), returnByValue: true, awaitPromise: true }, function(e, r) {
      var v = !e && r.result && r.result.value;
      if (v) out.push(String(v).slice(0, 500));
      if (--left === 0) fin();
    });
  });
}
function run(m) {
  if (st.text && /^(move|tap|scroll|text|key)$/.test(m.c)) {
    showPage(true);
    return;
  }
  switch (m.c) {
    case "go":
      go(m.u);
      break;
    case "back":
      back();
      break;
    case "home":
      go(HOME);
      break;
    case "reload":
      reload(true);
      break;
    case "list":
      if (st.text) {
        if (st.list) send({ list: JSON.parse(st.list), u: st.url });
        break;
      }
      st.list = null;
      pull();
      break;
    case "find":
      find(String(m.t || "").slice(0, 200));
      break;
    case "other":
      if (!playPage()) break;
      if (free) cfg.free = cfg.free.filter(function(h2) {
        return h2 !== free;
      });
      else force = true;
      save();
      full(st.url);
      break;
    case "watch":
      if (st.url === HOME) break;
      trail.push({ u: st.url, play: true });
      full(st.url);
      break;
    case "next":
      meant = Date.now();
      net(true);
      call("next", []);
      break;
    case "media":
      if (/^(toggle|play|pause|mute|-?\d{1,5}|x[\d.]{1,4}|@\d{1,6}(\.\d+)?)$/.test(m.a)) media(m.a);
      break;
    case "cap":
      if ([1080, 720, 480, 360].indexOf(m.v) < 0 || m.v === cfg.cap) break;
      cfg.cap = m.v;
      save();
      install(function() {
        if (st.url !== HOME && (st.v || st.stage)) reload(true);
      });
      push();
      break;
    case "sub":
      if (m.size) {
        cfg.subSize = Math.max(50, Math.min(300, Math.round(num(m.size, 300))));
        save();
        install();
      }
      inFilm("sub(" + JSON.stringify({ size: cfg.subSize, on: m.on === void 0 ? void 0 : Math.round(num(m.on, 50)) }) + ")");
      push();
      break;
    case "show":
      showPage(m.on === true);
      break;
    case "raw":
      var h = hostOf(st.url), i = cfg.raw.indexOf(h);
      if (!h || st.url === HOME) break;
      if (i < 0) cfg.raw.push(h);
      else cfg.raw.splice(i, 1);
      st.shown = false;
      save();
      blockFor(st.url);
      install(function() {
        reload(false);
      });
      push();
      break;
    case "move":
      move(num(m.x, 2e3), num(m.y, 2e3));
      break;
    case "tap":
      click();
      break;
    case "scroll":
      call("scroll", [Math.round(pos.x), Math.round(pos.y), num(m.y, 5e3)]);
      break;
    case "text":
      Array.from(String(m.s || "").slice(0, 2e3)).forEach(function(ch) {
        cdp("Input.dispatchKeyEvent", { type: "char", text: ch });
      });
      if (m.enter) key("Enter");
      break;
    case "key":
      key(m.k);
      break;
    case "tv":
      if (!/^(up|down|mute|off)$/.test(m.k)) break;
      if (m.k !== "off" && (rcState === "izin" || rcState === "yok")) media(m.k === "mute" ? "mute" : m.k === "up" ? "v+" : "v-");
      else rc.key(m.k);
      break;
    case "fav":
      if (!/^https?:/.test(st.url) || st.url === HOME) break;
      if (!cfg.favs.some(function(f) {
        return f.u === st.url;
      })) cfg.favs.push({ t: (st.title || hostOf(st.url)).slice(0, 60), u: st.url });
      if (cfg.favs.length > 40) cfg.favs.shift();
      save();
      push();
      send({ toast: "Favorilere eklendi" });
      break;
    case "unfav":
      cfg.favs = cfg.favs.filter(function(f) {
        return f.u !== m.u;
      });
      save();
      push();
      break;
    case "clear":
      cfg.recent = [];
      save();
      push();
      break;
    case "why":
      why();
      break;
    case "update":
      look(true);
      break;
  }
}
var phones = [];
var pushT = null;
function send(o) {
  var s = JSON.stringify(o);
  phones.forEach(function(p) {
    p.send(s);
  });
}
function vidNow() {
  var v = st.v;
  if (!v) return null;
  var o = {};
  Object.keys(v).forEach(function(k) {
    o[k] = v[k];
  });
  if (!v.p && !v.w) {
    o.c = Math.round((v.c + (Date.now() - st.vAt) / 1e3 * v.r) * 10) / 10;
    if (v.d) o.c = Math.min(o.c, v.d);
  }
  o.wait = v.w ? Math.round((Date.now() - st.waitAt) / 1e3) : 0;
  return o;
}
function state() {
  return { state: {
    going: going ? Math.round((Date.now() - going.t) / 1e3) + 1 : 0,
    on: !!conn,
    home: st.url === HOME || !st.url,
    url: st.url === HOME ? "" : st.url,
    title: st.title,
    loading: st.loading,
    text: !!st.text,
    free: !!free,
    play: playPage(),
    since: going ? 0 : Math.round((Date.now() - (st.at || Date.now())) / 1e3),
    typing: st.typing,
    stage: st.stage,
    shown: !!st.shown,
    raw: isRaw(st.url),
    ad: st.ad,
    v: vidNow(),
    cap: cfg.cap,
    sub: cfg.subSize,
    favs: cfg.favs,
    recent: cfg.recent,
    why: st.why || "",
    ver: VER,
    upd: upd ? upd.ver : ""
  } };
}
function push() {
  if (!pushT) pushT = setTimeout(function() {
    pushT = null;
    send(state());
  }, 120);
}
function lanIp() {
  var n = os.networkInterfaces(), out = [];
  Object.keys(n).forEach(function(k) {
    n[k].forEach(function(a) {
      if ((a.family === "IPv4" || a.family === 4) && !a.internal) out.push(a.address);
    });
  });
  return out.filter(function(a) {
    return /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(a);
  })[0] || out[0] || "127.0.0.1";
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, function(c) {
    return "&#" + c.charCodeAt(0) + ";";
  });
}
function hue(s) {
  var h = 7;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
  return h;
}
function qr() {
  var base2 = "http://" + lanIp() + ":" + PORT + "/", q = qrcode(0, "M");
  q.addData(base2 + "#" + cfg.code);
  q.make();
  return { addr: base2.replace(/^http:\/\/|\/$/g, ""), svg: q.createSvgTag({ cellSize: 8, margin: 16, scalable: true }) };
}
var pairAt = 0;
var pairIds = [];
function pair() {
  if (!conn || st.url === HOME) return;
  pairAt = Date.now();
  var q = qr(), x = "(" + pairScript.toString() + ")(" + [q.addr, cfg.code, q.svg].map(function(v) {
    return JSON.stringify(v);
  }).join(",") + ")";
  pairIds = [];
  Object.keys(contexts).forEach(function(id) {
    cdp("Page.createIsolatedWorld", { frameId: contexts[id], worldName: "tvkod" }, function(e, r) {
      if (e) return;
      pairIds.push(r.executionContextId);
      cdp("Runtime.evaluate", { expression: x, contextId: r.executionContextId });
    });
  });
}
function unpair() {
  if (!pairAt) return;
  pairAt = 0;
  pairIds.forEach(function(id) {
    cdp("Runtime.evaluate", { expression: "window.kapat&&kapat()", contextId: id });
  });
}
function home() {
  var q = qr();
  var tiles = cfg.favs.slice(0, 12).map(function(f) {
    return '<a href="' + esc(f.u) + '"><b style="background:hsl(' + hue(hostOf(f.u)) + ',42%,38%)">' + esc((f.t || "?").charAt(0).toUpperCase()) + "</b><span>" + esc(f.t) + "</span></a>";
  }).join("");
  var map = { CLS: phones.length ? "on" : "", QR: q.svg, ADDR: q.addr, CODE: cfg.code, TILES: tiles };
  return homeHtml.replace(/%%([A-Z]+)%%/g, function(a, k) {
    return map[k];
  });
}
function okHost(req) {
  return /^(\d{1,3}(\.\d{1,3}){3}|localhost)(:\d+)?$/.test(req.headers.host || "");
}
function local(req) {
  return /^(::ffff:)?127\.|^::1$/.test(req.socket.remoteAddress || "");
}
var server = http.createServer(function(req, res) {
  function out(code, type, body) {
    res.writeHead(code, { "Content-Type": type + "; charset=utf-8", "Cache-Control": "no-store", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer" });
    res.end(body);
  }
  if (!okHost(req)) return out(403, "text/plain", "");
  var p = url.parse(req.url).pathname;
  if (p === "/") return out(200, "text/html", phoneHtml);
  if (p === "/home" && local(req)) return out(200, "text/html", home());
  if (p === "/hello" && local(req) && /^http:\/\/(127\.0\.0\.1|localhost):8081$/.test(req.headers.origin || "")) {
    active = true;
    attach();
    res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
    return out(200, "application/json", JSON.stringify({ on: !!conn, error: lastError }));
  }
  out(404, "text/plain", "Bulunamad\u0131");
});
var fails = {};
var timers = [];
var socks = [];
var upd = null;
var gone = false;
server.on("upgrade", function(req, sock, head) {
  sock.on("error", function() {
  });
  var ip = req.socket.remoteAddress, now = Date.now(), f = fails[ip];
  if (f && now - f.t > 6e4) f = fails[ip] = null;
  if (!okHost(req) || f && f.n >= 8) return sock.destroy();
  var c = ws.serve(req, sock, head), ok = false;
  if (!c) return;
  c.onmessage = function(s) {
    var m;
    try {
      m = JSON.parse(s);
    } catch (e) {
      return;
    }
    if (!m || typeof m !== "object") return;
    if (!ok && m.hello) {
      if (Date.now() - pairAt > 2e4) pair();
      return;
    }
    if (!ok) {
      if (m.code !== cfg.code) {
        fails[ip] = fails[ip] || { n: 0, t: now };
        fails[ip].n++;
        c.send('{"denied":1}');
        return setTimeout(c.close, 200);
      }
      ok = true;
      phones.push(c);
      if (phones.length === 1) install();
      c.send(JSON.stringify(state()));
      if (st.list) c.send(JSON.stringify({ list: JSON.parse(st.list), u: st.url }));
      paired();
      unpair();
      return;
    }
    run(m, c);
  };
  c.onclose = function() {
    phones = phones.filter(function(p) {
      return p !== c;
    });
    if (ok) setTimeout(function() {
      paired();
      if (!phones.length && !gone) install();
    }, 4e3);
  };
});
server.on("error", function(e) {
  console.log("Sunucu hatas\u0131: " + e.message);
  if (e.code === "EADDRINUSE" && !gone) setTimeout(function() {
    if (!gone) server.listen(PORT, "0.0.0.0");
  }, 700);
});
function look(asked) {
  if (upd) {
    if (asked) swap();
    return;
  }
  update.check(REPO, VER, function(e, u) {
    if (gone) return;
    if (e) {
      console.log("G\xFCncelleme: " + e.message);
      if (asked) send({ toast: "G\xFCncelleme denetlenemedi" });
      return;
    }
    if (!u) {
      if (asked) send({ toast: "En g\xFCncel s\xFCr\xFCm\xFC kullan\u0131yorsunuz" });
      return;
    }
    upd = u;
    push();
    if (asked) swap();
    else swapIfIdle();
  });
}
function swapIfIdle() {
  if (upd && (!conn || st.url === HOME && !st.typing)) swap();
}
function swap() {
  if (gone || !upd) return;
  if (conn && st.url !== HOME) {
    cdp("Page.navigate", { url: HOME });
    return setTimeout(swap, 1500);
  }
  var u = upd, on = !!conn;
  gone = true;
  save();
  timers.forEach(function(t) {
    clearInterval(t);
    clearTimeout(t);
  });
  clearTimeout(saveT);
  clearTimeout(netT);
  clearTimeout(cutT);
  clearTimeout(goT);
  rc.close();
  if (conn) {
    if (scriptId) cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptId });
    cdp("Network.setBlockedURLs", { urls: [] });
    var w = conn;
    conn = null;
    w.onclose = function() {
    };
    setTimeout(function() {
      w.close();
    }, 200);
  }
  server.close();
  socks.slice().forEach(function(s) {
    s.destroy();
  });
  setTimeout(function() {
    try {
      new Function("require", "module", "tvDevir", u.src)(require, { exports: {} }, on);
      console.log("G\xFCncellendi: " + u.ver);
    } catch (e) {
      console.log("Yeni s\xFCr\xFCm a\xE7\u0131lamad\u0131: " + e.message);
      gone = false;
      upd = null;
      active = on;
      server.listen(PORT, "0.0.0.0");
      if (on) setTimeout(attach, 500);
    }
  }, 400);
}
server.on("connection", function(s) {
  socks.push(s);
  s.on("close", function() {
    socks.splice(socks.indexOf(s), 1);
  });
});
server.listen(PORT, "0.0.0.0");
timers.push(setInterval(function() {
  phones.forEach(function(p) {
    p.ping();
  });
}, 2e4));
if (typeof tvDevir !== "undefined" && tvDevir) {
  tvDevir = null;
  active = true;
  tries = 0, re = setInterval(function() {
    if (conn || ++tries > 15) return clearInterval(re);
    active = true;
    attach();
  }, 700);
}
var tries;
var re;
timers.push(setTimeout(function() {
  look(false);
}, 4e3));
timers.push(setInterval(function() {
  look(false);
}, 6 * 3600 * 1e3));
timers.push(setInterval(swapIfIdle, 5e3));
