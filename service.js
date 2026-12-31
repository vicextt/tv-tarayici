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
      function look2(base, fresh) {
        get(base + "/package.json", function(e, s) {
          if (e) return cb(e);
          var v;
          try {
            v = JSON.parse(s).version;
          } catch (x) {
            return cb(x);
          }
          if (!/^\d+\.\d+\.\d+$/.test(v)) return cb(new Error("s\xFCr\xFCm okunamad\u0131"));
          if (!newer(v, current)) return cb(null, null);
          get(base + "/service.js", function(e2, src) {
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

// package.json
var require_package = __commonJS({
  "package.json"(exports2, module2) {
    module2.exports = {
      name: "tv-tarayici",
      appName: "TV Taray\u0131c\u0131",
      version: "4.1.0",
      description: "Telefondan kontrol edilen sade taray\u0131c\u0131",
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
    module2.exports = function(K2, S) {
      if (window[K2]) return;
      var log = console.debug.bind(console), api = {}, top = false;
      try {
        top = window.top === window;
      } catch (e) {
      }
      function tell(m) {
        try {
          log(S, JSON.stringify(m));
        } catch (e) {
        }
      }
      Object.defineProperty(window, K2, { value: api, enumerable: false });
      var cur = null, hideT = null;
      api.cursor = function(x, y) {
        if (!cur) {
          cur = document.createElement("div");
          cur.style.cssText = 'all:initial;position:fixed;left:0;top:0;width:34px;height:34px;z-index:2147483647;pointer-events:none;will-change:transform;contain:strict;background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><path d="M3 2v25l7-6 4 10 5-2-4-10h9z" fill="#fff" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/></svg>') + '") no-repeat';
        }
        var f = document.fullscreenElement || document.webkitFullscreenElement, h = f && !/^(IFRAME|VIDEO)$/.test(f.tagName) ? f : document.documentElement;
        if (cur.parentNode !== h) h.appendChild(cur);
        cur.style.transform = "translate3d(" + (x - 3) + "px," + (y - 2) + "px,0)";
        cur.style.opacity = 1;
        clearTimeout(hideT);
        hideT = setTimeout(function() {
          cur.style.opacity = 0;
        }, 4e3);
      };
      var box = null, boxAt = 0;
      api.scroll = function(x, y, dy) {
        var now = Date.now();
        if (now - boxAt > 500 || box && !box.isConnected) {
          box = null;
          for (var e = document.elementFromPoint(x, y); e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
            if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) {
              box = e;
              break;
            }
          }
        }
        boxAt = now;
        if (box) {
          var b = box.scrollTop;
          box.scrollTop += dy;
          if (box.scrollTop !== b) return;
        }
        window.scrollBy(0, dy);
      };
      api.media = function(a) {
        var best = null, size = 0;
        [].forEach.call(document.querySelectorAll("video"), function(v) {
          var r = v.getBoundingClientRect(), s = r.width * r.height + (v.duration > 125 ? 1e7 : 0);
          if (r.width >= 200 && s > size) {
            size = s;
            best = v;
          }
        });
        if (!best || !best.readyState && !best.currentSrc) return false;
        if (a === "toggle") a = best.paused ? "play" : "pause";
        if (a === "play") {
          var p = best.play();
          if (p && p.catch) p.catch(function() {
          });
        } else if (a === "pause") best.pause();
        else best.currentTime = Math.max(0, best.currentTime + Number(a));
        return true;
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
      window.addEventListener("click", function(e) {
        var a = e.target && e.target.closest && e.target.closest("a[target]");
        if (a && e.isTrusted && !/^_(self|top|parent)$/i.test(a.target)) a.target = "_top";
      }, true);
      window.open = function(u) {
        try {
          u = new URL(u, document.baseURI).href;
        } catch (e) {
          return null;
        }
        if (/^https?:/.test(u)) tell({ t: "popup", u });
        return null;
      };
      var arrows = { 37: [-1, 0], 38: [0, -1], 39: [1, 0], 40: [0, 1] }, keys = { 415: "play", 19: "pause", 10252: "toggle", 413: "pause", 412: "-10", 417: "10" }, run2 = 0;
      window.addEventListener("keydown", function(ev) {
        var k = ev.keyCode, t = typing(document.activeElement), stop = true;
        if (!ev.isTrusted) return;
        if (arrows[k] && !(t && (k === 37 || k === 39))) {
          if (t) document.activeElement.blur();
          run2 = ev.repeat ? Math.min(run2 + 1, 14) : 0;
          tell({ t: "arrow", x: arrows[k][0] * (14 + run2 * 5), y: arrows[k][1] * (14 + run2 * 5) });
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
      if (top) document.addEventListener("DOMContentLoaded", function() {
        tell({ t: "ready", title: document.title, w: innerWidth, h: innerHeight });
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
    module2.exports = "<!DOCTYPE html>\n<html lang=\"tr\"><head><meta charset=\"utf-8\"><title>TV Taray\u0131c\u0131</title>\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#0b0b0d\">\n<meta name=\"apple-mobile-web-app-capable\" content=\"yes\"><meta name=\"mobile-web-app-capable\" content=\"yes\"><meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black\">\n<style>\n:root{--bg:#0b0b0d;--s1:#17171b;--s2:#26262c;--mu:#a9a9b2;--ac:#f2b544}\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\nhtml{height:100%;background:var(--bg);overflow:hidden;overscroll-behavior:none}\nbody{position:fixed;left:0;right:0;top:0;height:100dvh;margin:0;display:flex;flex-direction:column;gap:8px;padding:calc(env(safe-area-inset-top) + 8px) 12px calc(env(safe-area-inset-bottom) + 8px);background:var(--bg);color:#fff;font:16px/1.3 system-ui,-apple-system,sans-serif}\nbody.kb{padding-bottom:8px}body.kb .hk{display:none}\n[hidden]{display:none!important}\nbutton,input{font:inherit;color:inherit;border:0;margin:0;padding:0;background:var(--s2);border-radius:12px;min-height:48px;min-width:0}\nbutton{touch-action:manipulation;user-select:none;-webkit-user-select:none;font-weight:600;font-size:15px}button:active{opacity:.55}button:focus-visible{outline:2px solid var(--ac)}\ninput{flex:1;padding:0 14px;outline:0}input:focus{box-shadow:0 0 0 2px var(--ac)}input::placeholder{color:var(--mu)}\nform,.r{display:flex;gap:8px;flex:none}.r button{flex:1}form button{flex:none;padding:0 16px}.pr{background:var(--ac);color:#111}\n#ti{flex:none;color:var(--mu);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 4px;min-height:17px}\n#t{flex:1;min-height:90px;display:flex;gap:8px}\n#pad,#bar{background:var(--s1);border-radius:18px;touch-action:none;user-select:none;-webkit-user-select:none;display:flex;align-items:center;justify-content:center;text-align:center;color:var(--mu);font-size:14px}\n#pad{flex:1}#bar{width:60px;flex:none;flex-direction:column;justify-content:space-between;padding:18px 0;font-size:22px}#bar span{writing-mode:vertical-rl;font-size:13px}\n#kt.on{box-shadow:0 0 0 2px var(--ac)}\n#ls{position:absolute;z-index:5;left:0;right:0;bottom:0;top:calc(env(safe-area-inset-top) + 64px);background:var(--bg);overflow-y:auto;-webkit-overflow-scrolling:touch;padding:4px 16px 24px}\n#ls h2{font-size:14px;color:var(--mu);margin:18px 0 4px}#ls .i{display:block;width:100%;text-align:left;background:none;border-radius:0;border-bottom:1px solid var(--s2);padding:10px 0;font-size:16px;overflow-wrap:anywhere}#ls small{display:block;color:var(--mu);font-weight:400}\n#ls p{color:var(--mu);font-size:14px;margin:20px 0 0}#ls .r{margin-top:20px;flex-wrap:wrap}#ls .r button{min-width:44%}\n#pop{flex:none;display:flex;gap:8px;align-items:center;font-size:14px}#pop span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#pop button{padding:0 14px}\n#toast{position:fixed;left:16px;right:16px;top:calc(env(safe-area-inset-top) + 72px);background:#fff;color:#111;border-radius:12px;padding:14px 16px;font-weight:600;display:none;z-index:9}\n#gate{position:fixed;inset:0;background:var(--bg);padding:18vh 24px;z-index:8;display:none}#gate h1{margin:0}#gate p{color:var(--mu);margin:8px 0 20px}\n</style></head><body>\n<form id=\"af\"><input id=\"u\" placeholder=\"Site adresi veya arama\" enterkeyhint=\"go\" autocapitalize=\"off\" autocorrect=\"off\" autocomplete=\"off\" spellcheck=\"false\"><button class=\"pr\" id=\"ab\">A\xE7</button><button type=\"button\" id=\"x\" hidden>Kapat</button></form>\n<div id=\"ti\">Ba\u011Flan\u0131yor</div>\n<div id=\"t\"><div id=\"pad\"><div>Kayd\u0131r: imle\xE7<br>Dokun: t\u0131kla<br>\u0130ki parmak: sayfay\u0131 kayd\u0131r</div></div><div id=\"bar\"><b>\u25B2</b><span>Kayd\u0131r</span><b>\u25BC</b></div></div>\n<div id=\"pop\" hidden><span></span><button class=\"pr\">A\xE7</button><button>Kapat</button></div>\n<div class=\"r hk\"><button data-a=\"-10\">\u221210 sn</button><button data-a=\"toggle\">Oynat / Durdur</button><button data-a=\"10\">+10 sn</button></div>\n<div class=\"r hk\"><button data-c=\"back\">Geri</button><button data-c=\"home\">Ana sayfa</button><button data-c=\"reload\">Yenile</button></div>\n<form id=\"kf\"><input id=\"kt\" placeholder=\"Klavye: TV'ye yaz\" enterkeyhint=\"enter\" autocapitalize=\"off\" autocorrect=\"off\" autocomplete=\"off\" spellcheck=\"false\"><button type=\"button\" id=\"bs\" aria-label=\"Sil\">\u232B</button><button id=\"en\">Enter</button></form>\n<div id=\"ls\" hidden></div>\n<div id=\"gate\"><h1>Kodu girin</h1><p>Kod TV ekran\u0131nda yaz\u0131yor.</p><form id=\"gf\"><input id=\"g\" autocapitalize=\"off\" autocomplete=\"off\" autocorrect=\"off\"><button class=\"pr\">Ba\u011Flan</button></form></div>\n<div id=\"toast\" role=\"status\"></div>\n<script>\nconst $ = i => document.getElementById(i), all = q => document.querySelectorAll(q);\nconst get = k => { try { return localStorage[k] || ''; } catch (e) { return ''; } }, put = (k, v) => { try { localStorage[k] = v; } catch (e) {} };\nlet code = location.hash.slice(1) || get('code'), s = null, w = null, tt, denied = false;\nput('code', code); const keep = () => { try { history.replaceState(null, '', code ? '/#' + code : '/'); } catch (e) {} }; keep();\nconst send = o => { if (w && w.readyState === 1) w.send(JSON.stringify(o)); };\nfunction el(t, c, x) { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }\nfunction toast(t) { $('toast').textContent = t; $('toast').style.display = 'block'; clearTimeout(tt); tt = setTimeout(() => $('toast').style.display = 'none', 3000); }\nfunction gate(on) { $('gate').style.display = on ? 'block' : 'none'; }\nfunction open() {\n  if (w && w.readyState < 2) return;\n  const c = w = new WebSocket('ws://' + location.host + '/ws'); let first = true;\n  c.onopen = () => c.send(JSON.stringify(code ? { code } : { hello: 1 }));\n  if (!code) gate(true);\n  c.onmessage = e => {\n    const m = JSON.parse(e.data);\n    if (m.denied) { denied = true; code = ''; put('code', ''); toast('Kod yanl\u0131\u015F veya de\u011Fi\u015Fmi\u015F'); w = null; c.onclose = null; return open(); }\n    if (m.toast) toast(m.toast);\n    if (m.popup) popup(m.popup);\n    if (m.state) {\n      const p = s || {}; s = m.state;\n      if (p.ver && p.ver !== s.ver) return location.reload();\n      gate(false); if (first) { keep(); first = false; }\n      if (p.url !== s.url) { last = $('kt').value = ''; $('pop').hidden = true; }\n      if (s.typing && !p.typing) last = $('kt').value = '';\n      draw();\n    }\n  };\n  c.onclose = () => { if (w !== c) return; $('ti').textContent = 'TV ba\u011Flant\u0131s\u0131 yok, yeniden deneniyor'; if (!denied) setTimeout(open, 1500); };\n}\ndocument.addEventListener('visibilitychange', () => { if (!document.hidden && !denied) open(); });\nconst host = u => { try { return new URL(u).hostname.replace(/^www\\./, ''); } catch (e) { return ''; } };\nfunction draw() {\n  $('ti').textContent = !s.on ? 'TV\\'de TV Taray\u0131c\u0131\\'y\u0131 a\xE7\u0131n' : s.home ? 'Ana sayfa' : (s.loading ? 'Y\xFCkleniyor: ' : '') + (s.title || host(s.url));\n  $('kt').className = s.typing ? 'on' : ''; $('kt').placeholder = s.typing ? 'TV\\'deki kutuya yaz\u0131n' : 'Klavye: TV\\'ye yaz';\n}\n// Site yeni pencere a\xE7mak isterse TV'de tek pencere oldu\u011Fu i\xE7in size sorulur\nfunction popup(u) { const b = $('pop'); b.hidden = false; b.children[0].textContent = 'Yeni pencere: ' + host(u); b.children[1].onclick = () => { b.hidden = true; send({ c: 'go', u }); }; b.children[2].onclick = () => b.hidden = true; }\n\n// ---------- Adres ve ge\xE7mi\u015F ----------\nfunction menu(on) { $('ls').hidden = $('x').hidden = !on; $('ab').hidden = false; if (!on) return $('u').blur(); list(); }\nfunction list() {\n  const b = $('ls'), row = o => { const r = el('button', 'i', o.t); r.append(el('small', '', host(o.u))); r.onclick = () => go(o.u); return r; };\n  b.replaceChildren();\n  if (!s) return;\n  const r = el('div', 'r'), add = (t, f) => { const x = el('button', '', t); x.onclick = f; r.append(x); };\n  if (!s.home) add(s.fav ? 'Favoriden \xE7\u0131kar' : 'Favoriye ekle', () => { send({ c: 'fav' }); menu(false); });\n  add('Tabu', () => { send({ c: 'game' }); menu(false); }); add('G\xFCncelle', () => { send({ c: 'update' }); menu(false); }); add('Ge\xE7mi\u015Fi sil', () => { send({ c: 'clear' }); menu(false); });\n  if (s.favs.length) b.append(el('h2', '', 'Favoriler'), ...s.favs.map(row));\n  if (s.recent.length) b.append(el('h2', '', 'Son a\xE7\u0131lanlar'), ...s.recent.map(row));\n  b.append(r, el('p', '', 'S\xFCr\xFCm ' + s.ver));\n}\nfunction go(u) { send({ c: 'go', u }); $('u').value = ''; menu(false); }\n$('u').onfocus = () => menu(true); $('x').onclick = () => { $('u').value = ''; menu(false); };\n$('af').onsubmit = e => { e.preventDefault(); const u = $('u').value.trim(); if (u) go(u); };\nall('[data-c]').forEach(b => b.onclick = () => send({ c: b.dataset.c }));\nall('[data-a]').forEach(b => b.onclick = () => send({ c: 'media', a: b.dataset.a }));\n\n// ---------- Klavye: yazd\u0131k\xE7a TV'ye gider, d\xFCzeltmeler de aynen uygulan\u0131r ----------\nlet last = '', comp = false;\nfunction sync() {\n  const a = Array.from(last), b = Array.from($('kt').value); let i = 0;\n  while (i < a.length && i < b.length && a[i] === b[i]) i++;\n  if (a.length > i) send({ c: 'key', k: 'Backspace', n: a.length - i });\n  if (b.length > i) send({ c: 'text', s: b.slice(i).join('') });\n  last = $('kt').value;\n}\n$('kt').addEventListener('compositionstart', () => comp = true); $('kt').addEventListener('compositionend', () => { comp = false; sync(); });\n$('kt').addEventListener('input', () => { if (!comp) sync(); });\n$('kt').addEventListener('keydown', e => { if (e.key === 'Backspace' && !$('kt').value) send({ c: 'key', k: 'Backspace' }); });\n$('kf').onsubmit = e => { e.preventDefault(); sync(); send({ c: 'key', k: 'Enter' }); last = $('kt').value = ''; };\n$('bs').onclick = () => { if (last) { $('kt').value = Array.from($('kt').value).slice(0, -1).join(''); sync(); } else send({ c: 'key', k: 'Backspace' }); };\n// Telefon klavyesi a\xE7\u0131l\u0131nca dokunmatik alan g\xF6r\xFCn\xFCr kals\u0131n\nconst vv = window.visualViewport, fit = () => { if (!vv) return; const kb = innerHeight - vv.height > 120; document.body.classList.toggle('kb', kb); document.body.style.height = kb ? vv.height + 'px' : ''; document.body.style.top = kb ? vv.offsetTop + 'px' : ''; };\nif (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }\n$('gf').onsubmit = e => { e.preventDefault(); code = $('g').value.trim().toLowerCase(); put('code', code); denied = false; const o = w; w = null; if (o) o.close(); open(); };\n\n// ---------- Dokunmatik alan ve kayd\u0131rma: hareketler birle\u015Fir, saniyede en \xE7ok 30 kez gider ----------\nlet mx = 0, my = 0, sy = 0, mt = null, fling = 0;\nconst out = () => { mt = null; const x = Math.round(mx), y = Math.round(my), z = Math.round(sy); if (x || y) send({ c: 'move', x, y }); if (z) send({ c: 'scroll', y: z }); mx -= x; my -= y; sy -= z; };\nconst later = () => { if (!mt) mt = setTimeout(out, 33); };\nconst mid = t => [...t].reduce((a, x) => [a[0] + x.clientX / t.length, a[1] + x.clientY / t.length], [0, 0]);\n// Parmak h\u0131zl\u0131 \xE7ekilince sayfa biraz daha kayar, dokununca durur\nfunction glide(v) { cancelAnimationFrame(fling); let p = performance.now(); (function f(t) { const d = Math.min(50, Math.max(0, (t || p) - p)); p = t || p; sy += v * d; v *= Math.pow(.996, d); if (d) later(); if (Math.abs(v) > .1) fling = requestAnimationFrame(f); })(); }\nfunction touch(e, strip) {\n  let px, py, moved = 0, many = false, t0 = 0, v = 0, pt = 0;\n  e.addEventListener('touchstart', ev => { ev.preventDefault(); cancelAnimationFrame(fling); const t = ev.targetTouches; if (document.activeElement === $('u')) $('u').blur(); [px, py] = mid(t); if (t.length === 1) { moved = 0; many = false; t0 = Date.now(); } else many = true; v = 0; pt = ev.timeStamp; }, { passive: false });\n  e.addEventListener('touchmove', ev => {\n    ev.preventDefault(); const [x, y] = mid(ev.targetTouches), dx = x - px, dy = y - py, dt = Math.max(1, ev.timeStamp - pt); px = x; py = y; pt = ev.timeStamp; moved += Math.abs(dx) + Math.abs(dy);\n    if (strip || many) { sy -= dy * 4; v = v * .6 - dy * 4 / dt * .4; }\n    else { const k = 1.6 + Math.min(3.4, Math.hypot(dx, dy) / dt * 2.2); mx += dx * k; my += dy * k; }\n    later();\n  }, { passive: false });\n  e.addEventListener('touchend', ev => {\n    ev.preventDefault(); if (ev.targetTouches.length) { [px, py] = mid(ev.targetTouches); return; }\n    if (strip || many) { if (Math.abs(v) > .4 && ev.timeStamp - pt < 80) glide(v); } else if (moved < 10 && Date.now() - t0 < 600) { clearTimeout(mt); out(); send({ c: 'tap' }); }\n  }, { passive: false });\n}\ntouch($('pad'), false); touch($('bar'), true); open();\n</script></body></html>\n";
  }
});

// src/home.html
var require_home = __commonJS({
  "src/home.html"(exports2, module2) {
    module2.exports = "<!DOCTYPE html>\n<html lang=\"tr\"><head><meta charset=\"utf-8\"><title>Ana sayfa</title>\n<style>\n*{box-sizing:border-box}body{margin:0;height:100vh;background:#0d1615;color:#eef5f1;font-family:sans-serif;display:flex;overflow:hidden}\nmain{flex:1;padding:8vh 5vw 5vh;display:flex;flex-direction:column}\n#c{font-size:11vh;line-height:1;font-weight:300;letter-spacing:-.02em}#dt{font-size:2.8vh;color:#9db3ab;margin:1.4vh 0 5vh}\ninput{width:100%;font:inherit;font-size:3vh;padding:2.5vh 2vw;border:0;border-radius:5vh;background:#172422;color:#fff;outline:0}input:focus{background:#22332f;box-shadow:0 0 0 .4vh #f2b544}input::placeholder{color:#9db3ab}\n.g{display:flex;flex-wrap:wrap;margin:5vh -1vw 0 -2.2vw;max-height:42vh;overflow:hidden}\n.g a{width:9.400vw;margin:0 .6vw 3vh;padding:1.4vh 0;border-radius:2.4vh;color:#eef5f1;text-decoration:none;text-align:center}.g a:hover{background:#eef5f1;color:#0d1615}\n.g b{display:block;width:11vh;height:11vh;line-height:11vh;margin:0 auto;border-radius:3vh;font-size:5vh;color:#fff}.g span{display:block;margin-top:1.4vh;padding:0 .6vw;font-size:2.1vh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\nfooter{margin-top:auto;font-size:2vh;color:#9db3ab}\naside{width:27vw;margin:5vh 3vw 5vh 0;border-radius:4vh;background:#eef5f1;color:#0d1615;padding:4vh 2.4vw;display:flex;flex-direction:column;justify-content:center}\naside h1{font-size:3.2vh;line-height:1.25;margin:0 0 2vh}aside svg{width:100%;max-height:42vh;display:block}aside p{font-size:2.2vh;line-height:1.55;margin:2.4vh 0 0}aside strong{font-size:2.8vh}\n#ok{display:none;margin:5vh 4vw 0 0;font-size:2.2vh;color:#9db3ab;white-space:nowrap}#ok i{display:inline-block;width:1.4vh;height:1.4vh;border-radius:50%;background:#f2b544;margin-right:.6vw}\n#ok button{font:inherit;color:#eef5f1;background:#172422;border:0;border-radius:3vh;padding:1.2vh 1.2vw;margin-left:1vw}#ok button:hover{background:#eef5f1;color:#0d1615}\n.on aside{display:none}.on #ok{display:block}\n</style></head><body class=\"%%CLS%%\">\n<main><div id=\"c\">&nbsp;</div><div id=\"dt\">&nbsp;</div><form id=\"f\"><input id=\"q\" placeholder=\"Adres yaz\u0131n veya aray\u0131n\" autocomplete=\"off\"></form>\n<div class=\"g\">%%TILES%%</div><footer>Kumandada ye\u015Fil: ana sayfa, sar\u0131: telefon kodu</footer></main>\n<div id=\"ok\"><i></i>Telefon ba\u011Fl\u0131<button onclick=\"document.body.className=''\">QR kodu g\xF6ster</button></div>\n<aside><h1>Telefonla kontrol etmek i\xE7in okutun</h1>%%QR%%<p>veya telefonda a\xE7\u0131n:<br><strong>%%ADDR%%</strong><br>Kod: <strong>%%CODE%%</strong></p></aside>\n<script>\nvar D = ['Pazar', 'Pazartesi', 'Sal\u0131', '\xC7ar\u015Famba', 'Per\u015Fembe', 'Cuma', 'Cumartesi'], M = ['Ocak', '\u015Eubat', 'Mart', 'Nisan', 'May\u0131s', 'Haziran', 'Temmuz', 'A\u011Fustos', 'Eyl\xFCl', 'Ekim', 'Kas\u0131m', 'Aral\u0131k'];\nfunction p(n) { return (n < 10 ? '0' : '') + n; }\n(function tick() {\n  var d = new Date();\n  document.getElementById('c').textContent = p(d.getHours()) + ':' + p(d.getMinutes());\n  document.getElementById('dt').textContent = d.getDate() + ' ' + M[d.getMonth()] + ' ' + D[d.getDay()];\n  setTimeout(tick, 60000 - d % 60000 + 50);\n})();\ndocument.getElementById('f').onsubmit = function (e) {\n  e.preventDefault();\n  var s = document.getElementById('q').value.trim();\n  if (!s) return;\n  location.href = /^https?:\\/\\//i.test(s) ? s : /^[^\\s\\/]+\\.[^\\s\\/.]{2,}(\\/\\S*)?$/.test(s) ? 'https://' + s : 'https://www.google.com/search?q=' + encodeURIComponent(s);\n};\n</script></body></html>\n";
  }
});

// src/kartlar.txt
var require_kartlar = __commonJS({
  "src/kartlar.txt"(exports2, module2) {
    module2.exports = "Kardan adam:k\u0131\u015F,havu\xE7,beyaz,yuvarlamak,burun\nLahmacun:k\u0131yma,hamur,ayran,limon,f\u0131r\u0131n\nY\u0131lba\u015F\u0131:aral\u0131k,ocak,gece,kutlama,hindi\nU\xE7ak:pilot,g\xF6ky\xFCz\xFC,havaalan\u0131,kanat,hostes\nBerber:sa\xE7,makas,t\u0131ra\u015F,sakal,kesmek\nD\xFC\u011F\xFCn:gelin,damat,tak\u0131,salon,evlenmek\nBuzdolab\u0131:so\u011Fuk,mutfak,yemek,dondurucu,beyaz e\u015Fya\nFil:hortum,b\xFCy\xFCk,hayvan,Afrika,di\u015F\nGalatasaray:futbol,sar\u0131,k\u0131rm\u0131z\u0131,aslan,Fenerbah\xE7e\nNasreddin Hoca:e\u015Fek,f\u0131kra,g\xF6l,kavuk,Ak\u015Fehir\nK\u0131na gecesi:gelin,d\xFC\u011F\xFCn,a\u011Flamak,el,k\u0131z evi\n\xC7ay:bardak,demlik,Rize,i\xE7mek,\u015Feker\nAsans\xF6r:bina,kat,d\xFC\u011Fme,merdiven,\xE7\u0131kmak\nDi\u015F hekimi:dolgu,\xE7\xFCr\xFCk,koltuk,a\u011F\u0131z,\xE7ekmek\nDeprem:sallanmak,fay,y\u0131k\u0131lmak,bina,Richter\nMangal:et,k\xF6m\xFCr,piknik,ate\u015F,k\xF6fte\nKapal\u0131\xE7ar\u015F\u0131:\u0130stanbul,alt\u0131n,turist,al\u0131\u015Fveri\u015F,d\xFCkkan\nPasaport:yurt d\u0131\u015F\u0131,vize,g\xFCmr\xFCk,\xFClke,seyahat\nG\xFCne\u015F g\xF6zl\xFC\u011F\xFC:yaz,cam,g\xF6z,takmak,\u0131\u015F\u0131k\nPenguen:kutup,siyah,beyaz,buz,ku\u015F\nKahve fal\u0131:fincan,T\xFCrk kahvesi,gelecek,telve,bakmak\nBayram har\xE7l\u0131\u011F\u0131:para,el \xF6pmek,\xE7ocuk,\u015Feker,ziyaret\nTrafik \u0131\u015F\u0131\u011F\u0131:k\u0131rm\u0131z\u0131,ye\u015Fil,araba,durmak,sar\u0131\nDenizalt\u0131:su,gemi,periskop,derin,asker\nHalay:d\xFC\u011F\xFCn,davul,zurna,oynamak,mendil\nEhliyet:araba,s\xFCr\xFCc\xFC,s\u0131nav,kurs,polis\nZ\xFCrafa:boyun,uzun,hayvan,yaprak,Afrika\nBaklava:tatl\u0131,Gaziantep,f\u0131st\u0131k,\u015Ferbet,yufka\nK\xFCt\xFCphane:kitap,sessiz,okumak,raf,\xF6d\xFCn\xE7\nAmbulans:hasta,hastane,siren,acil,112\nBar\u0131\u015F Man\xE7o:\u015Fark\u0131,uzun sa\xE7,y\xFCz\xFCk,Da\u011Flar Da\u011Flar,b\u0131y\u0131k\nKemer:pantolon,takmak,bel,deri,u\xE7ak\nTavla:zar,pul,oyun,kap\u0131,mars\nHamam:kese,s\u0131cak,y\u0131kanmak,g\xF6bek ta\u015F\u0131,tellak\nPara\u015F\xFCt:atlamak,u\xE7ak,g\xF6ky\xFCz\xFC,a\xE7\u0131lmak,d\xFC\u015Fmek\nKaradeniz:hamsi,Trabzon,ye\u015Fil,kemen\xE7e,Temel\nKar\u0131nca:k\xFC\xE7\xFCk,\xE7al\u0131\u015Fkan,b\xF6cek,yuva,a\u011Fustos b\xF6ce\u011Fi\nKumanda:televizyon,kanal,d\xFC\u011Fme,pil,de\u011Fi\u015Ftirmek\n\xC7anakkale:sava\u015F,bo\u011Faz,\u015Fehit,Truva,k\xF6pr\xFC\nS\xFCnnet:\xE7ocuk,erkek,d\xFC\u011F\xFCn,kesmek,pelerin\nEmzik:bebek,a\u011F\u0131z,a\u011Flamak,biberon,anne\nBumerang:atmak,geri gelmek,Avustralya,f\u0131rlatmak,tahta\nKaplumba\u011Fa:yava\u015F,kabuk,tav\u015Fan,hayvan,Caretta\nSimit:susam,\xE7ay,yuvarlak,sokak,peynir\nTerlik:ev,ayak,anne,giymek,ayakkab\u0131\nKemal Sunal:\u0130nek \u015Eaban,film,komedi,Hababam S\u0131n\u0131f\u0131,oyuncu\nTaksi:sar\u0131,\u015Fof\xF6r,araba,\xFCcret,durak\nHastane:doktor,hem\u015Fire,hasta,ameliyat,ila\xE7\nG\xF6kku\u015Fa\u011F\u0131:renk,ya\u011Fmur,yedi,g\xFCne\u015F,g\xF6ky\xFCz\xFC\nFutbol:top,gol,ma\xE7,kale,stadyum\nKolonya:limon,el,bayram,koku,d\xF6kmek\nDolmu\u015F:minib\xFCs,\u015Fof\xF6r,para,yolcu,m\xFCsait\nTimsah:di\u015F,nehir,ye\u015Fil,g\xF6zya\u015F\u0131,s\xFCr\xFCngen\nNazar boncu\u011Fu:mavi,g\xF6z,takmak,kem,korumak\nA\u015Fure:tatl\u0131,Nuh,nohut,kom\u015Fu,bu\u011Fday\nKapadokya:balon,peribacas\u0131,Nev\u015Fehir,ma\u011Fara,G\xF6reme\nUyku:yatak,gece,g\xF6zlerini kapatmak,r\xFCya,yorgun\nFoto\u011Fraf:\xE7ekmek,kamera,g\xFCl\xFCmsemek,alb\xFCm,poz\nPijama:gece,giymek,yatak,uyumak,\xE7izgili\nK\u0131na:el,k\u0131rm\u0131z\u0131,gelin,yakmak,boya\nTur\u015Fu:lahana,sirke,salatal\u0131k,kavanoz,ek\u015Fi\nRobot:makine,yapay,metal,programlamak,insan\nF\u0131rt\u0131na:r\xFCzgar,ya\u011Fmur,\u015Fim\u015Fek,deniz,hava\nPamukkale:beyaz,Denizli,traverten,termal,su\n\xD6r\xFCmcek:a\u011F,sekiz,bacak,b\xF6cek,zehir\nYo\u011Furt:s\xFCt,ayran,kase,mayalamak,beyaz\nSihirbaz:\u015Fapka,tav\u015Fan,numara,de\u011Fnek,g\xF6steri\nAnahtar:kap\u0131,kilit,a\xE7mak,ev,metal\n\xC7\xF6p kutusu:atmak,pis,po\u015Fet,ka\u011F\u0131t,kapak\n\u0130ftar:oru\xE7,Ramazan,ezan,yemek,pide\nKravat:tak\u0131m elbise,boyun,ba\u011Flamak,erkek,g\xF6mlek\nVampir:kan,di\u015F,Drakula,gece,sar\u0131msak\nBal\u0131k tutmak:olta,deniz,yem,i\u011Fne,Galata\nSak\u0131z:\xE7i\u011Fnemek,balon,naneli,a\u011F\u0131z,yap\u0131\u015Fmak\n\u015Eemsiye:ya\u011Fmur,a\xE7mak,\u0131slanmak,tutmak,su\nSelfie:foto\u011Fraf,telefon,\xE7ekmek,\xF6n kamera,\xE7ubuk\nMant\u0131:Kayseri,yo\u011Furt,hamur,k\u0131yma,k\xFC\xE7\xFCk\nKamyon:y\xFCk,\u015Fof\xF6r,b\xFCy\xFCk,ta\u015F\u0131mak,ara\xE7\nCumhuriyet:Atat\xFCrk,29 Ekim,bayram,ilan,y\xF6netim\nS\xFCp\xFCrge:temizlik,toz,elektrikli,yer,cad\u0131\nKa\u015F\u0131k\xE7\u0131 Elmas\u0131:Topkap\u0131,m\xFCze,de\u011Ferli,ta\u015F,Osmanl\u0131\nKangal:k\xF6pek,Sivas,\xE7oban,sucuk,koyun\n\u0130skender:Bursa,d\xF6ner,yo\u011Furt,tereya\u011F\u0131,domates sosu\nUzay:gezegen,astronot,y\u0131ld\u0131z,roket,bo\u015Fluk\nOkey:ta\u015F,\u0131staka,d\xF6rt ki\u015Fi,kahvehane,oyun\nHoroz:sabah,\xF6tmek,tavuk,Denizli,ibik\nAslan:kral,orman,yele,kedi,k\xFCkremek\nDo\u011Fum g\xFCn\xFC:pasta,mum,hediye,ya\u015F,\xFCflemek\nSark\u0131t:ma\u011Fara,damla,tavan,dikit,kire\xE7\nMerdiven:\xE7\u0131kmak,inmek,basamak,kat,asans\xF6r\n\xC7i\u011F k\xF6fte:ac\u0131,bulgur,marul,yo\u011Furmak,Ad\u0131yaman\nM\xFCze:tarih,eser,gezmek,eski,sergilemek\nKelebek:kanat,t\u0131rt\u0131l,u\xE7mak,b\xF6cek,renkli\nSurvivor:ada,Acun,yar\u0131\u015Fma,\xFCnl\xFCler,dokunulmazl\u0131k\nSivrisinek:\u0131s\u0131rmak,kan,yaz,ka\u015F\u0131nmak,v\u0131z\u0131ldamak\nLimonata:sar\u0131,i\xE7ecek,ek\u015Fi,yaz,\u015Feker\nG\xF6lge:g\xFCne\u015F,karanl\u0131k,\u0131\u015F\u0131k,takip etmek,a\u011Fa\xE7\nKurba\u011Fa:ye\u015Fil,z\u0131plamak,prens,\xF6pmek,g\xF6l\nSaklamba\xE7:saymak,ebe,sobe,\xE7ocuk,bulmak\nTren:ray,istasyon,vagon,makinist,Haydarpa\u015Fa\nT\xFCrk bayra\u011F\u0131:ay,y\u0131ld\u0131z,k\u0131rm\u0131z\u0131,direk,dalgalanmak\nYast\u0131k:ba\u015F,uyumak,yatak,kaz t\xFCy\xFC,yumu\u015Fak\nD\xF6ner:et,ekmek,\u015Fi\u015F,d\xFCr\xFCm,kesmek\nU\u011Fur b\xF6ce\u011Fi:k\u0131rm\u0131z\u0131,siyah,benek,\u015Fans,u\xE7mak\nFatih Sultan Mehmet:\u0130stanbul,fethetmek,padi\u015Fah,1453,Osmanl\u0131\nAyna:bakmak,yans\u0131ma,cam,kendini,banyo\nDalg\u0131\xE7:deniz,t\xFCp,su,dalmak,palet\nKanepe:oturmak,salon,koltuk,uzanmak,mobilya\nTermometre:ate\u015F,derece,\xF6l\xE7mek,s\u0131cakl\u0131k,c\u0131va\nNoel Baba:geyik,sakal,hediye,k\u0131rm\u0131z\u0131,baca\nKestane:k\u0131\u015F,soba,sokak,s\u0131cak,kabuk\nPiyango:bilet,ikramiye,\xE7ekili\u015F,kazanmak,y\u0131lba\u015F\u0131\nHindi:y\u0131lba\u015F\u0131,yemek,k\xFCmes,kabarmak,tavuk\n\xC7am a\u011Fac\u0131:ye\u015Fil,s\xFCs,y\u0131lba\u015F\u0131,i\u011Fne,orman\nHavai fi\u015Fek:g\xF6ky\xFCz\xFC,patlamak,kutlama,renkli,gece\nGeri say\u0131m:on,dokuz,y\u0131lba\u015F\u0131,s\u0131f\u0131r,roket\nKonfeti:patlatmak,parti,ka\u011F\u0131t,renkli,kutlama\nEjderha:ate\u015F,kanat,masal,u\xE7mak,\xC7in\nKarpuz:yaz,k\u0131rm\u0131z\u0131,\xE7ekirdek,Diyarbak\u0131r,peynir\n\xDCt\xFC:k\u0131r\u0131\u015F\u0131k,g\xF6mlek,s\u0131cak,buhar,elbise\nHarita:yol,\xFClke,bakmak,ka\u011F\u0131t,y\xF6n\nKakt\xFCs:diken,\xE7\xF6l,bitki,su,saks\u0131\nBanka:para,kredi,hesap,kart,soygun\nYunus:deniz,memeli,ak\u0131ll\u0131,z\u0131plamak,g\xF6steri\nTatil:yaz,deniz,otel,dinlenmek,i\u015F\nPinokyo:burun,yalan,tahta,kukla,uzamak\nPide:Ramazan,f\u0131r\u0131n,hamur,k\u0131ymal\u0131,Karadeniz\nPostac\u0131:mektup,da\u011F\u0131tmak,PTT,zarf,kap\u0131\n\xC7ad\u0131r:kamp,kurmak,uyumak,do\u011Fa,kuma\u015F\nK\u0131na \xE7i\xE7e\u011Fi:bah\xE7e,saks\u0131,pembe,bitki,tohum\nSauna:s\u0131cak,terlemek,buhar,Finlandiya,ah\u015Fap\nBoks:eldiven,ring,yumruk,Muhammed Ali,d\xF6v\xFC\u015F\nTarkan:\u015Fark\u0131c\u0131,\u015E\u0131mar\u0131k,megastar,Kuzu Kuzu,dans\nM\u0131s\u0131r:patlamak,sinema,piramit,ko\xE7an,sar\u0131\nDedektif:su\xE7,iz,Sherlock Holmes,ara\u015Ft\u0131rmak,cinayet\nBisiklet:pedal,iki teker,zincir,s\xFCrmek,kask\nKibrit:yakmak,ate\u015F,\xE7\xF6p,kutu,\xE7akmak\nAy\u0131:bal,k\u0131\u015F uykusu,orman,kahverengi,hayvan\nOrkestra:\u015Fef,m\xFCzik,\xE7almak,keman,konser\nPusula:y\xF6n,kuzey,m\u0131knat\u0131s,ibre,g\xF6stermek\nTelevizyon:izlemek,ekran,kanal,dizi,kumanda\nLeylek:bebek,g\xF6\xE7,baca,uzun bacak,ku\u015F\nAy:gece,D\xFCnya,g\xF6ky\xFCz\xFC,dolunay,Armstrong\nBulmaca:gazete,\xE7\xF6zmek,kelime,kare,yukar\u0131dan a\u015Fa\u011F\u0131ya\nGelin:d\xFC\u011F\xFCn,beyaz,damat,duvak,kaynana\nSatran\xE7:\u015Fah,mat,vezir,tahta,at\nKaynana:gelin,anne,damat,evlilik,dil\n\u0130tfaiye:yang\u0131n,s\xF6nd\xFCrmek,k\u0131rm\u0131z\u0131,su,merdiven\nDondurma:k\xFClah,so\u011Fuk,Mara\u015F,yalamak,yaz\nEfes:antik,\u0130zmir,Sel\xE7uk,k\xFCt\xFCphane,harabe\nT\u0131rnak:parmak,oje,kesmek,uzatmak,makas\nH\u0131rs\u0131z:\xE7almak,polis,maske,ev,yakalamak\nZeybek:oynamak,Ege,efe,diz,Atat\xFCrk\nKulakl\u0131k:m\xFCzik,dinlemek,ses,takmak,kablosuz\nSaat:zaman,kol,akrep,yelkovan,dakika\nVolkan:lav,da\u011F,patlamak,yanarda\u011F,k\xFCl\nZeytin:kahvalt\u0131,ya\u011F,siyah,Ege,\xE7ekirdek\nG\xFCr\xFClt\xFC:ses,kom\u015Fu,y\xFCksek,rahats\u0131z,sessiz\nKaraoke:\u015Fark\u0131,mikrofon,s\xF6ylemek,s\xF6z,e\u011Flence\nD\xFCrb\xFCn:uzak,bakmak,g\xF6rmek,g\xF6z,yakla\u015Ft\u0131rmak\nHacivat:Karag\xF6z,g\xF6lge,perde,oyun,Bursa\nPazar:g\xFCn,sebze,tezgah,meyve,pazarl\u0131k\nG\xFCre\u015F:ya\u011Fl\u0131,K\u0131rkp\u0131nar,minder,pehlivan,kispet\nDamat:gelin,d\xFC\u011F\xFCn,evlenmek,tak\u0131m elbise,ayakkab\u0131\nB\xF6rek:yufka,peynir,su,\u0131spanak,anne\nBerjer:koltuk,oturmak,salon,tek ki\u015Filik,mobilya\nDeve:h\xF6rg\xFC\xE7,\xE7\xF6l,hendek,kum,hayvan\nMikrofon:ses,\u015Fark\u0131c\u0131,konu\u015Fmak,sahne,tutmak\n\xC7orap:ayak,giymek,delik,tek,ayakkab\u0131\nKahvalt\u0131:sabah,peynir,\xE7ay,yumurta,Van\nTitanik:gemi,batmak,buzda\u011F\u0131,film,Leonardo DiCaprio\nAmeliyat:doktor,narkoz,kesmek,hastane,diki\u015F\nHeykel:ta\u015F,yontmak,sanat,k\u0131p\u0131rdamamak,meydan\nMumya:M\u0131s\u0131r,sarg\u0131,piramit,firavun,\xF6l\xFC\nSinema:film,bilet,patlam\u0131\u015F m\u0131s\u0131r,perde,salon\n\u0130stanbul:Bo\u011Faz,\u015Fehir,k\xF6pr\xFC,kalabal\u0131k,34\nTrakt\xF6r:tarla,\xE7ift\xE7i,s\xFCrmek,k\xF6y,tekerlek\nCimri:para,harcamak,pinti,Moli\xE8re,varyemez\nHorlamak:uyku,ses,gece,burun,rahats\u0131z\nPilav:pirin\xE7,tencere,kuru fasulye,tane,beyaz\nK\u0131rm\u0131z\u0131 Ba\u015Fl\u0131kl\u0131 K\u0131z:kurt,b\xFCy\xFCkanne,orman,sepet,masal\nBavul:tatil,k\u0131yafet,valiz,tekerlek,toplamak\nUzaktan e\u011Fitim:okul,bilgisayar,Zoom,pandemi,\xF6\u011Fretmen\nKaleci:futbol,eldiven,gol,tutmak,top\nYalan:do\u011Fru,s\xF6ylemek,Pinokyo,kand\u0131rmak,burun\nDedikodu:arkas\u0131ndan,konu\u015Fmak,kom\u015Fu,anlatmak,k\u0131s\u0131r\nK\u0131s\u0131r:bulgur,alt\u0131n g\xFCn\xFC,salata,nar ek\u015Fisi,maydanoz\nH\u0131z cezas\u0131:polis,radar,araba,para,s\xFCrat\nFren:araba,durmak,pedal,basmak,ayak\nDiyet:kilo,zay\u0131flamak,yemek,kalori,spor\nAnkara:ba\u015Fkent,An\u0131tkabir,Meclis,\u015Fehir,06\nHipnoz:uyumak,sarka\xE7,g\xF6z,telkin,saat\nPalya\xE7o:sirk,burun,g\xFCld\xFCrmek,makyaj,k\u0131rm\u0131z\u0131\nKlima:serin,yaz,hava,s\u0131cak,so\u011Futmak\n";
  }
});

// src/tabu.js
var require_tabu = __commonJS({
  "src/tabu.js"(exports2, module2) {
    var crypto2 = require("crypto");
    var CARDS = require_kartlar().split("\n").filter(Boolean).map(function(l) {
      var i = l.indexOf(":");
      return { w: l.slice(0, i), no: l.slice(i + 1).split(",") };
    });
    var TIMES = [45, 60, 90];
    var ROUNDS = [3, 5, 8];
    var PASS = 3;
    function shuffle(a) {
      for (var i = a.length - 1; i > 0; i--) {
        var j = crypto2.randomBytes(4).readUInt32BE(0) % (i + 1), t = a[i];
        a[i] = a[j];
        a[j] = t;
      }
      return a;
    }
    module2.exports = function(qr2) {
      var players = [], tvs = [], phase = "lobi", deck = [], card = null, cardNo = 0, score = [0, 0], turns = [0, 0], team = 0, who = null, last = [null, null], pass = 0, log = [], secs = 60, rounds = 5, timer = null, endAt = 0, rest = 0, pushT2 = null, api = {};
      function on(p) {
        return p.socks.length > 0;
      }
      function host() {
        return players.filter(on)[0] || null;
      }
      function members(t) {
        return players.filter(function(p) {
          return p.team === t && on(p);
        });
      }
      function enough() {
        return members(0).length > 1 && members(1).length > 1;
      }
      function smaller() {
        return members(0).length <= members(1).length ? 0 : 1;
      }
      function view2() {
        var h = host();
        return {
          phase,
          score,
          turns,
          rounds,
          secs,
          team,
          who: who && who.name,
          pass,
          log,
          ok: enough(),
          left: phase === "tur" ? Math.max(0, endAt - Date.now()) : phase === "ara" ? rest : secs * 1e3,
          players: players.filter(on).map(function(p) {
            return { n: p.name, t: p.team, host: p === h };
          })
        };
      }
      function push2() {
        if (pushT2) return;
        pushT2 = setTimeout(function() {
          pushT2 = null;
          var v = view2(), h = host();
          tvs.forEach(function(c) {
            c.send(JSON.stringify({ g: v }));
          });
          players.filter(on).forEach(function(p) {
            var role = !who || phase === "lobi" || phase === "bitti" ? "" : p === who ? "anlatan" : p.team === team ? "tahmin" : "rakip";
            var s = JSON.stringify({ g: v, me: { name: p.name, team: p.team, host: p === h, role, no: cardNo, card: phase === "tur" && role !== "tahmin" && role ? card : null } });
            p.socks.forEach(function(c) {
              c.send(s);
            });
          });
        }, 30);
      }
      function halt() {
        clearTimeout(timer);
        timer = null;
      }
      function run2(ms) {
        halt();
        phase = "tur";
        endAt = Date.now() + ms;
        timer = setTimeout(function() {
          endTurn();
          push2();
        }, ms);
      }
      function deal() {
        if (!deck.length) deck = shuffle(CARDS.slice());
        card = deck.pop();
        cardNo++;
      }
      function next() {
        var all = players.filter(function(p2) {
          return p2.team === team;
        }), i = all.indexOf(last[team]), k, p;
        for (k = 1; k <= all.length; k++) {
          p = all[(i + k) % all.length];
          if (on(p)) {
            last[team] = p;
            return p;
          }
        }
        return null;
      }
      function ready() {
        halt();
        phase = "sira";
        card = null;
        who = next();
      }
      function endTurn() {
        halt();
        if (card) log.push({ w: card.w, r: "sure" });
        card = null;
        turns[team]++;
        if (turns[0] === turns[1] && turns[0] >= rounds && score[0] !== score[1]) {
          phase = "bitti";
          who = null;
          return;
        }
        team = 1 - team;
        ready();
      }
      function start2() {
        if (!enough()) return;
        score = [0, 0];
        turns = [0, 0];
        log = [];
        last = [null, null];
        team = crypto2.randomBytes(1)[0] & 1;
        ready();
      }
      function begin() {
        log = [];
        pass = PASS;
        deal();
        run2(secs * 1e3);
      }
      function pause() {
        if (phase === "tur") {
          rest = Math.max(1e3, endAt - Date.now());
          halt();
          phase = "ara";
        }
      }
      function fresh() {
        halt();
        phase = "lobi";
        who = null;
        card = null;
        log = [];
        score = [0, 0];
        turns = [0, 0];
      }
      function judge(r) {
        if (r === "pas") {
          if (!pass) return;
          pass--;
        } else score[team] += r === "dogru" ? 1 : -1;
        log.push({ w: card.w, r });
        deal();
      }
      api.toggle = function() {
        if (phase === "lobi") start2();
        else if (phase === "sira") {
          if (who && on(who)) begin();
          else ready();
        } else if (phase === "tur") pause();
        else if (phase === "ara") run2(rest);
        else fresh();
        push2();
      };
      api.tv = function(c) {
        tvs.push(c);
        var q = qr2();
        c.send(JSON.stringify({ qr: q.svg, addr: q.addr }));
        push2();
        c.onclose = function() {
          tvs = tvs.filter(function(x) {
            return x !== c;
          });
          if (!tvs.length) {
            pause();
            push2();
          }
        };
      };
      api.join = function(c, m) {
        var id = String(m.id || ""), name = String(m.name || "").replace(/\s+/g, " ").trim().slice(0, 14), p;
        if (!/^[a-z0-9]{16,40}$/.test(id) || !name) return c.close();
        p = players.filter(function(x) {
          return x.id === id;
        })[0];
        if (!p) {
          if (players.length >= 40) {
            c.send('{"full":1}');
            return setTimeout(c.close, 200);
          }
          p = { id, name, socks: [], team: smaller() };
          players.push(p);
        }
        p.name = name;
        p.socks.push(c);
        push2();
        c.onmessage = function(s) {
          var m2, boss = p === host();
          try {
            m2 = JSON.parse(s);
          } catch (e) {
            return;
          }
          if (!m2 || typeof m2 !== "object") return;
          var live = phase === "tur" && m2.no === cardNo;
          if (m2.c === "team" && phase !== "tur" && phase !== "ara" && p !== who) p.team = m2.t === 1 ? 1 : 0;
          else if (m2.c === "go" && phase === "sira" && p === who) begin();
          else if ((m2.c === "dogru" || m2.c === "pas") && live && p === who) judge(m2.c);
          else if (m2.c === "tabu" && live && p.team !== team) judge("tabu");
          else if (m2.c === "toggle" && boss) api.toggle();
          else if (m2.c === "skip" && boss && phase === "sira") ready();
          else if (m2.c === "new" && boss) fresh();
          else if (m2.c === "secs" && boss && phase === "lobi" && TIMES.indexOf(m2.n) >= 0) secs = m2.n;
          else if (m2.c === "rounds" && boss && phase === "lobi" && ROUNDS.indexOf(m2.n) >= 0) rounds = m2.n;
          else return;
          push2();
        };
        c.onclose = function() {
          p.socks = p.socks.filter(function(x) {
            return x !== c;
          });
          setTimeout(function() {
            if (!on(p) && phase === "lobi") {
              players = players.filter(function(x) {
                return x !== p;
              });
              push2();
            }
          }, 6e4);
          push2();
        };
      };
      api.ping = function() {
        tvs.forEach(function(c) {
          c.ping();
        });
        players.forEach(function(p) {
          p.socks.forEach(function(c) {
            c.ping();
          });
        });
      };
      api.stop = function() {
        halt();
        clearTimeout(pushT2);
      };
      return api;
    };
  }
});

// src/tabu-tv.html
var require_tabu_tv = __commonJS({
  "src/tabu-tv.html"(exports2, module2) {
    module2.exports = "<!DOCTYPE html>\n<html lang=\"tr\"><head><meta charset=\"utf-8\"><title>Tabu</title>\n<style>\n*{box-sizing:border-box}body{margin:0;height:100vh;overflow:hidden;background:#1d1a2b;color:#fff;font-family:sans-serif;display:grid;grid-template-columns:23vw 1fr 23vw}\nh1,h2,p,ul{margin:0;padding:0}ul{list-style:none}\n.t{padding:5vh 2vw;text-align:center;overflow:hidden;opacity:.55}.t.on{opacity:1}#t0{background:#c2352b}#t1{background:#1f63b5}\n.t h2{font-size:4vh}.t b{display:block;font-size:24vh;line-height:1.15;font-weight:800}.t p{font-size:2.600vh;margin-bottom:3vh}.t li{font-size:3.200vh;line-height:1.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.t .w{background:#fff;color:#1d1a2b;border-radius:1vh;font-weight:700}\n#m{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4vh 3vw;text-align:center;min-width:0}\n#h{font-size:6.500vh;line-height:1.2}#s{font-size:3.200vh;line-height:1.45;color:#cfcade;margin-top:1.500vh}\n#c{font-size:34vh;line-height:1.1;font-weight:800;letter-spacing:-.03em}#c.z{color:#ffcf3f}\n#q{background:#fff;border-radius:1vw;width:46vh;height:46vh;margin:3vh 0;padding:1vh}#q svg{width:100%;height:100%}#ad{font-size:3.200vh}\n#l{display:flex;flex-wrap:wrap;justify-content:center;margin-top:3vh;max-height:27vh;overflow:hidden}#l li{font-size:3vh;padding:.8vh 1.200vw;margin:.5vh .4vw;border-radius:1vh;background:#38334d}#l .dogru{background:#1f7a4a}#l .tabu{background:#c2352b}#l .pas,#l .sure{color:#cfcade}\n.hide{display:none!important}\n</style></head><body>\n<div class=\"t\" id=\"t0\"><h2>K\u0131rm\u0131z\u0131</h2><b></b><p></p><ul></ul></div>\n<div id=\"m\"><h1 id=\"h\"></h1><div id=\"c\"></div><p id=\"s\"></p><div id=\"q\"></div><p id=\"ad\"></p><ul id=\"l\"></ul></div>\n<div class=\"t\" id=\"t1\"><h2>Mavi</h2><b></b><p></p><ul></ul></div>\n<script>\nvar $ = function (i) { return document.getElementById(i); }, g = null, end = 0, was = '', cnt = 0, tick = 0, audio = null, N = ['K\u0131rm\u0131z\u0131', 'Mavi'];\nfunction el(t, x, c) { var e = document.createElement(t); e.textContent = x; if (c) e.className = c; return e; }\nfunction beep(l, d) { try { audio = audio || new AudioContext(); l.forEach(function (f, i) { var o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + i * .15; o.type = d ? 'square' : 'sine'; o.frequency.value = f; o.connect(v); v.connect(audio.destination); v.gain.setValueAtTime(d ? .12 : .2, t); v.gain.exponentialRampToValueAtTime(.001, t + (d || .25)); o.start(t); o.stop(t + (d || .25) + .02); }); } catch (e) {} }\nfunction clock() { if (!g) return; var s = Math.ceil((g.phase === 'tur' ? Math.max(0, end - Date.now()) : g.left) / 1000); if ($('c').textContent !== String(s)) $('c').textContent = s; $('c').className = g.phase !== 'tur' && g.phase !== 'ara' ? 'hide' : s <= 10 ? 'z' : ''; if (g.phase === 'tur' && s <= 5 && s > 0 && s !== tick) beep([880]); tick = s; }\nfunction draw() {\n  var lob = g.phase === 'lobi', live = g.phase === 'tur' || g.phase === 'ara', fin = g.phase === 'bitti', win = g.score[0] > g.score[1] ? 0 : 1;\n  [0, 1].forEach(function (t) {\n    var b = $('t' + t), u = b.querySelector('ul'); b.className = 't' + (lob || (fin ? win === t : g.team === t) ? ' on' : '');\n    b.querySelector('b').textContent = g.score[t]; b.querySelector('p').textContent = lob ? '' : g.turns[t] + ' / ' + Math.max(g.rounds, g.turns[t]) + ' tur';\n    u.textContent = ''; g.players.filter(function (p) { return p.t === t; }).slice(0, 9).forEach(function (p) { u.appendChild(el('li', p.n, !lob && !fin && g.team === t && p.n === g.who ? 'w' : '')); });\n  });\n  $('h').textContent = lob ? 'Tabu' : g.phase === 'sira' ? (g.who ? 'S\u0131ra: ' + g.who : 'Anlatacak oyuncu bekleniyor') : fin ? N[win] + ' tak\u0131m kazand\u0131!' : g.phase === 'ara' ? 'Duraklat\u0131ld\u0131' : g.who + ' anlat\u0131yor';\n  $('s').textContent = lob ? (g.ok ? 'Herkes geldiyse ilk kat\u0131lan telefonundan ba\u015Flats\u0131n ya da kumandada Tamam\\'a bas\u0131n' : 'Karekodu okutup kat\u0131l\u0131n. Her tak\u0131mda en az 2 ki\u015Fi olmal\u0131') : g.phase === 'sira' ? 'Telefonunda Ba\u015Fla\\'ya dokununca s\xFCre i\u015Fler' : fin ? g.score[0] + ' - ' + g.score[1] + '. Yeni oyun i\xE7in Tamam' : g.phase === 'ara' ? 'S\xFCrd\xFCrmek i\xE7in Tamam' : N[g.team] + ' tak\u0131m tahmin ediyor. Kalan pas: ' + g.pass;\n  $('q').className = $('ad').className = lob ? '' : 'hide';\n  var l = $('l'); l.textContent = ''; g.log.slice(-14).forEach(function (x) { l.appendChild(el('li', x.w + (x.r === 'dogru' ? ' +1' : x.r === 'tabu' ? ' tabu \u22121' : x.r === 'pas' ? ' pas' : ' s\xFCre bitti'), x.r)); });\n  if (g.log.length > cnt && live) { var r = g.log[g.log.length - 1].r; if (r === 'dogru') beep([660, 880]); else if (r === 'tabu') beep([140], .7); else beep([440]); }\n  if (was === 'tur' && (g.phase === 'sira' || fin)) beep(fin ? [523, 659, 784, 1047, 784, 1047] : [392, 330, 262]);\n  cnt = g.log.length; was = g.phase; clock();\n}\nsetInterval(clock, 200);\n(function open() {\n  var w = new WebSocket('ws://' + location.host + '/ws');\n  w.onopen = function () { w.send('{\"oyun\":\"tv\"}'); };\n  w.onmessage = function (e) { var m = JSON.parse(e.data); if (m.qr) { $('q').innerHTML = m.qr; $('ad').textContent = m.addr; } if (m.g) { g = m.g; end = Date.now() + g.left; draw(); } };\n  w.onclose = function () { setTimeout(open, 1500); };\n})();\n</script></body></html>\n";
  }
});

// src/tabu.html
var require_tabu2 = __commonJS({
  "src/tabu.html"(exports2, module2) {
    module2.exports = "<!DOCTYPE html>\n<html lang=\"tr\"><head><meta charset=\"utf-8\"><title>Tabu</title>\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#1d1a2b\">\n<style>\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html{background:#1d1a2b}\nbody{margin:0 auto;max-width:560px;min-height:100dvh;color:#fff;font:17px/1.4 system-ui,-apple-system,sans-serif;padding:calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 16px);display:flex;flex-direction:column}\n[hidden]{display:none!important}h1,p{margin:0}h1{font-size:30px;line-height:1.2}\nbutton,input{font:inherit;border:0;border-radius:12px;min-height:52px;padding:0 14px;margin:0}button{background:#38334d;color:#fff;font-weight:650;touch-action:manipulation;user-select:none;-webkit-user-select:none}button:active{opacity:.6}button:disabled{opacity:.45}button:focus-visible,input:focus-visible{outline:3px solid #ffcf3f}\ninput{background:#fff;color:#1d1a2b;font-size:20px;width:100%}.go{background:#ffcf3f;color:#2b2100}[aria-pressed=true]{background:#fff;color:#1d1a2b}\n.b,#play{display:flex;flex-direction:column;gap:12px}#play{flex:1}.r{display:flex;gap:8px}.r button{flex:1;padding:0 6px}.mu{color:#cfcade;font-size:15px}\n#top{display:flex;align-items:center;justify-content:space-between;gap:10px;border-radius:12px;padding:10px 14px;font-weight:700}.k0{background:#c2352b}.k1{background:#1f63b5}#tm{font-size:28px;font-variant-numeric:tabular-nums}\n#card{background:#fff;color:#1d1a2b;border-radius:14px;overflow:hidden;text-align:center}#card h1{padding:18px 10px;background:#ffcf3f;overflow-wrap:break-word}#card p{font-size:23px;font-weight:650;padding:9px;border-top:1px solid #e6e2ef}\n#big{flex:1;display:flex;flex-direction:column;justify-content:center;text-align:center;gap:10px;min-height:150px}\n#act{display:flex;gap:10px}#act button{min-height:84px;font-size:22px;flex:1}#ok{background:#1f7a4a;flex:2!important}#ta{background:#c2352b}\n#tl{display:grid;grid-template-columns:1fr 1fr;gap:10px}#tl>div{border-radius:12px;padding:10px 14px;min-height:90px;overflow-wrap:anywhere}#tl b{display:block}\n</style></head><body>\n<form id=\"in\" class=\"b\"><h1>Tabu</h1><p>Ad\u0131n\u0131z\u0131 yaz\u0131p kat\u0131l\u0131n.</p><input id=\"nm\" maxlength=\"14\" placeholder=\"Ad\u0131n\u0131z\" autocomplete=\"given-name\" enterkeyhint=\"go\"><button class=\"go\">Kat\u0131l</button></form>\n<div id=\"play\" hidden><div id=\"top\"><span id=\"tt\"></span><span id=\"tm\"></span></div>\n<div id=\"card\" hidden></div><div id=\"big\"><h1 id=\"st\" role=\"status\"></h1><p id=\"sb\" class=\"mu\"></p></div>\n<div id=\"act\"><button id=\"pa\">Pas</button><button id=\"ok\">Do\u011Fru</button><button id=\"ta\">TABU!</button></div>\n<button id=\"go\" class=\"go\" hidden>Ba\u015Fla</button>\n<div id=\"lob\" class=\"b\"><div id=\"tl\"></div><button id=\"sw\">Tak\u0131m de\u011Fi\u015Ftir</button></div>\n<div id=\"bo\" class=\"b\"><div id=\"se\" class=\"b\"><p class=\"mu\">Tur s\xFCresi</p><div class=\"r\" id=\"sc\"></div><p class=\"mu\">Tak\u0131m ba\u015F\u0131na tur</p><div class=\"r\" id=\"ro\"></div></div><button id=\"tg\"></button><button id=\"sk\">Bu oyuncuyu atla</button><button id=\"nw\">Oyunu ba\u015Ftan ba\u015Flat</button></div></div>\n<script>\nconst $ = i => document.getElementById(i), N = ['K\u0131rm\u0131z\u0131', 'Mavi'];\nconst get = k => { try { return localStorage[k] || ''; } catch (e) { return ''; } }, put = (k, v) => { try { localStorage[k] = v; } catch (e) {} };\nlet id = get('oid'), name = get('oad'), w = null, g = null, me = null, end = 0, full = false, seen = -1;\nif (!id) { id = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''); put('oid', id); }\nconst send = o => { if (w && w.readyState === 1) w.send(JSON.stringify(o)); };\nconst mk = (t, x) => { const e = document.createElement(t); e.textContent = x; return e; };\nfunction open() {\n  if (!name || full || w && w.readyState < 2) return;\n  const c = w = new WebSocket('ws://' + location.host + '/ws');\n  c.onopen = () => c.send(JSON.stringify({ oyun: 'ben', id, name }));\n  c.onmessage = e => { const m = JSON.parse(e.data); if (m.full) { full = true; $('st').textContent = 'Oyun dolu'; return; } if (m.g) { g = m.g; me = m.me; end = Date.now() + g.left; draw(); } };\n  c.onclose = () => { if (!full) { $('sb').textContent = 'TV ba\u011Flant\u0131s\u0131 koptu, yeniden deneniyor'; setTimeout(open, 1500); } };\n  $('in').hidden = true; $('play').hidden = false; if (!g) { ['act', 'lob', 'bo'].forEach(i => $(i).hidden = true); $('st').textContent = 'Ba\u011Flan\u0131yor'; }\n}\ndocument.addEventListener('visibilitychange', () => { if (!document.hidden) open(); });\nconst clock = () => { if (g) $('tm').textContent = g.phase === 'tur' || g.phase === 'ara' ? Math.ceil((g.phase === 'tur' ? Math.max(0, end - Date.now()) : g.left) / 1000) : g.phase === 'lobi' ? '' : g.score.join(' - '); };\nsetInterval(clock, 200);\nfunction pick(box, l, cur, u, f) { box.replaceChildren(...l.map(v => { const b = mk('button', v + u); b.setAttribute('aria-pressed', v === cur); b.onclick = () => f(v); return b; })); }\nfunction draw() {\n  const p = g.phase, r = me.role, lob = p === 'lobi', tur = p === 'tur', win = g.score[0] > g.score[1] ? 0 : 1, card = tur && me.card;\n  $('top').className = 'k' + me.team; $('tt').textContent = me.name + ', ' + N[me.team] + ' tak\u0131m'; clock();\n  $('card').hidden = !card; $('big').hidden = !!card;\n  if (card && seen !== me.no) { $('card').replaceChildren(mk('h1', card.w), ...card.no.map(x => mk('p', x))); if (r === 'anlatan') scrollTo(0, 0); }\n  seen = card ? me.no : -1;\n  $('st').textContent = lob ? (g.ok ? (me.host ? 'Herkes geldiyse ba\u015Flat\u0131n' : 'Ba\u015Flamas\u0131 bekleniyor') : 'Oyuncular bekleniyor') : p === 'bitti' ? (win === me.team ? 'Kazand\u0131n\u0131z!' : N[win] + ' tak\u0131m kazand\u0131') : p === 'ara' ? 'Duraklat\u0131ld\u0131' : p === 'sira' ? (r === 'anlatan' ? 'S\u0131ra sizde!' : 'S\u0131ra: ' + (g.who || 'bekleniyor')) : 'Tahmin edin!';\n  $('sb').textContent = lob ? (g.ok ? '' : 'Her tak\u0131mda en az 2 ki\u015Fi olmal\u0131') : p === 'sira' ? (r === 'anlatan' ? 'Kelimeyi tak\u0131m\u0131n\u0131za anlat\u0131n, alttaki yasak kelimeleri s\xF6ylemeyin. Haz\u0131r olunca ba\u015Flay\u0131n.' : r === 'rakip' ? 'Rakip anlatacak. Yasak kelimeyi s\xF6ylerse Tabu\\'ya basacaks\u0131n\u0131z.' : 'Tak\u0131m\u0131n\u0131z tahmin edecek') : tur ? g.who + ' anlat\u0131yor, siz ba\u011F\u0131rarak tahmin edin' : '';\n  $('act').hidden = !card; $('pa').hidden = $('ok').hidden = r !== 'anlatan'; $('ta').hidden = r !== 'rakip'; $('pa').disabled = !g.pass; $('pa').textContent = 'Pas (' + g.pass + ')';\n  $('go').hidden = !(p === 'sira' && r === 'anlatan');\n  $('lob').hidden = !lob && p !== 'bitti';\n  $('tl').replaceChildren(...[0, 1].map(t => { const d = document.createElement('div'); d.className = 'k' + t; d.append(mk('b', N[t]), mk('span', g.players.filter(x => x.t === t).map(x => x.n).join(', ') || 'Kimse yok')); return d; }));\n  $('bo').hidden = !me.host || tur && r === 'anlatan'; $('se').hidden = !lob; $('sk').hidden = p !== 'sira'; $('nw').hidden = lob || p === 'bitti' || tur;\n  $('tg').hidden = p === 'sira'; $('tg').disabled = lob && !g.ok; $('tg').className = tur ? '' : 'go'; $('tg').textContent = { lobi: 'Oyunu ba\u015Flat', tur: 'Duraklat', ara: 'S\xFCrd\xFCr', bitti: 'Yeni oyun' }[p] || '';\n  pick($('sc'), [45, 60, 90], g.secs, ' sn', n => send({ c: 'secs', n })); pick($('ro'), [3, 5, 8], g.rounds, '', n => send({ c: 'rounds', n }));\n}\n$('in').onsubmit = e => { e.preventDefault(); name = $('nm').value.trim(); if (!name) return $('nm').focus(); put('oad', name); $('nm').blur(); open(); scrollTo(0, 0); };\n[['ok', 'dogru'], ['pa', 'pas'], ['ta', 'tabu']].forEach(([b, c]) => $(b).onclick = () => send({ c, no: me.no }));\n$('go').onclick = () => send({ c: 'go' }); $('tg').onclick = () => send({ c: 'toggle' }); $('sk').onclick = () => send({ c: 'skip' }); $('sw').onclick = () => send({ c: 'team', t: 1 - me.team });\n$('nw').onclick = () => { if (confirm('Skor silinip ba\u015Ftan ba\u015Flas\u0131n m\u0131?')) send({ c: 'new' }); };\n$('nm').value = name; open();\n</script></body></html>\n";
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
var VER = require_package().version;
var REPO = "vicextt/tv-tarayici";
var pageScript = require_page();
var pairScript = require_pair();
var phoneHtml = require_phone();
var homeHtml = require_home();
var tabu = require_tabu();
var gameTvHtml = require_tabu_tv();
var gameHtml = require_tabu2();
var PORT = 8790;
var HOME = "http://127.0.0.1:" + PORT + "/home";
var GAME = "http://127.0.0.1:" + PORT + "/tabu";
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
  recent: [],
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
var saveT = null;
var st = { url: "", title: "", loading: false, typing: false };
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
  conn = w;
  lastError = "";
  contexts = {};
  waits = {};
  scriptId = null;
  mainFrame = null;
  moving = dirty = false;
  w.onmessage = function(s) {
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
  cdp("Page.addScriptToEvaluateOnNewDocument", { source: "(" + pageScript.toString() + ")(" + JSON.stringify(K) + "," + JSON.stringify(SECRET) + ")" }, function(e, r) {
    if (conn !== w) return;
    if (e) lastError = "Betik eklenemedi: " + e.message;
    scriptId = r && r.identifier;
    cdp("Page.navigate", { url: HOME });
    setTimeout(function() {
      look(false);
    }, 1500);
  });
}
function hostOf(u) {
  return (url.parse(u || "").hostname || "").replace(/^www\./, "");
}
var events = {
  "Runtime.executionContextCreated": function(p) {
    var a = p.context.auxData || {};
    if (a.isDefault !== false && a.frameId) contexts[p.context.id] = a.frameId;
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
    if (said[m.t]) said[m.t](m);
  },
  "Page.frameNavigated": function(p) {
    if (p.frame.parentId) return;
    mainFrame = p.frame.id;
    st.typing = false;
    st.title = "";
    if (p.frame.unreachableUrl || /^chrome-error:/.test(p.frame.url)) send({ toast: "Sayfa a\xE7\u0131lamad\u0131" });
    st.url = p.frame.unreachableUrl || p.frame.url;
    push();
  },
  "Page.navigatedWithinDocument": function(p) {
    if (p.frameId === mainFrame) {
      st.url = p.url;
      push();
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
var said = {
  ready: function(m) {
    view.w = m.w || view.w;
    view.h = m.h || view.h;
    st.title = String(m.title || "").slice(0, 200);
    if (/^https?:/.test(st.url) && st.url !== HOME && st.url !== GAME) {
      cfg.recent = cfg.recent.filter(function(r) {
        return r.u !== st.url;
      });
      cfg.recent.unshift({ t: (st.title || hostOf(st.url)).slice(0, 120), u: st.url });
      cfg.recent = cfg.recent.slice(0, 10);
      clearTimeout(saveT);
      saveT = setTimeout(save, 3e3);
    }
    push();
  },
  focus: function(m) {
    if (st.typing !== m.v) {
      st.typing = m.v;
      push();
    }
  },
  popup: function(m) {
    send({ popup: String(m.u).slice(0, 2e3) });
  },
  arrow: function(m) {
    move(m.x, m.y, true);
  },
  ok: function() {
    if (st.url === GAME) game.toggle();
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
  }
};
function leave(cb) {
  var over = false, t = setTimeout(done, 2500);
  function done() {
    if (over) return;
    over = true;
    clearTimeout(t);
    cb();
  }
  cdp("Runtime.terminateExecution");
  page("1", done);
}
function go(s) {
  s = String(s || "").trim().slice(0, 4e3);
  if (!s) return;
  if (!/^https?:\/\//i.test(s)) s = /^[^\s\/]+\.[^\s\/.]{2,}(:\d+)?(\/\S*)?$/.test(s) ? "https://" + s : "https://www.google.com/search?q=" + encodeURIComponent(s);
  leave(function() {
    cdp("Page.navigate", { url: s }, function(e, r) {
      if (e || r && r.errorText && r.errorText !== "net::ERR_ABORTED") send({ toast: "Sayfa a\xE7\u0131lamad\u0131" });
    });
  });
}
function back() {
  cdp("Page.getNavigationHistory", {}, function(e, r) {
    if (e) return;
    var n = r.entries[r.currentIndex - 1];
    if (!n || /:8081\/module\//.test(n.url)) return go(HOME);
    leave(function() {
      cdp("Page.navigateToHistoryEntry", { entryId: n.id });
    });
  });
}
function media(a) {
  var ids = Object.keys(contexts).map(Number);
  (function next() {
    var id = ids.shift();
    if (!id) return send({ toast: "Oynat\u0131labilir video bulunamad\u0131" });
    cdp("Runtime.evaluate", { expression: "!!window." + K + "&&" + K + ".media(" + JSON.stringify(a) + ")", contextId: id, userGesture: true, returnByValue: true }, function(e, r) {
      if (e || !r.result || r.result.value !== true) next();
    });
  })();
}
var moving = false;
var dirty = false;
var stepAt = 0;
var stepT = null;
var rolled = 0;
var hoverT = null;
function hover() {
  clearTimeout(hoverT);
  hoverT = null;
  cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: Math.round(pos.x), y: Math.round(pos.y) });
}
function move(dx, dy, edge) {
  var ny = pos.y + dy;
  if (edge && (ny >= view.h - 2 && dy > 0 || ny <= 0 && dy < 0)) rolled += dy * 5;
  pos.x = Math.max(0, Math.min(view.w - 2, pos.x + dx));
  pos.y = Math.max(0, Math.min(view.h - 2, ny));
  dirty = true;
  clearTimeout(hoverT);
  hoverT = setTimeout(hover, 120);
  flush();
}
function flush() {
  if (moving || stepT || !(dirty || rolled) || !conn) return;
  var rest = 60 - (Date.now() - stepAt);
  if (rest > 0) {
    stepT = setTimeout(function() {
      stepT = null;
      flush();
    }, rest);
    return;
  }
  stepAt = Date.now();
  var x = Math.round(pos.x), y = Math.round(pos.y), o = "window." + K, s = "";
  if (dirty) s += K + ".cursor(" + x + "," + y + ");";
  if (rolled) s += K + ".scroll(" + x + "," + y + "," + Math.round(rolled) + ");";
  moving = true;
  dirty = false;
  rolled = 0;
  var over = false, t = setTimeout(done, 1500);
  function done() {
    if (over) return;
    over = true;
    clearTimeout(t);
    moving = false;
    flush();
  }
  page("if(" + o + "){" + s + "}", done);
}
function click() {
  hover();
  call("cursor", [Math.round(pos.x), Math.round(pos.y)]);
  ["mousePressed", "mouseReleased"].forEach(function(t) {
    cdp("Input.dispatchMouseEvent", { type: t, x: Math.round(pos.x), y: Math.round(pos.y), button: "left", clickCount: 1 });
  });
}
var KEYS = { Enter: 13, Backspace: 8, Escape: 27 };
function key(k) {
  var c = KEYS[k];
  if (!c) return;
  var o = { type: k === "Enter" ? "keyDown" : "rawKeyDown", key: k, code: k, windowsVirtualKeyCode: c, nativeVirtualKeyCode: c };
  if (k === "Enter") {
    o.text = "\r";
  }
  cdp("Input.dispatchKeyEvent", o);
  cdp("Input.dispatchKeyEvent", { type: "keyUp", key: k, code: k, windowsVirtualKeyCode: c, nativeVirtualKeyCode: c });
}
function num(v, lim) {
  v = Number(v) || 0;
  return Math.max(-lim, Math.min(lim, v));
}
function run(m) {
  switch (m.c) {
    case "move":
      move(num(m.x, 2e3), num(m.y, 2e3));
      break;
    case "scroll":
      rolled += num(m.y, 5e3);
      flush();
      break;
    case "tap":
      click();
      break;
    case "text":
      Array.from(String(m.s || "").slice(0, 2e3)).forEach(function(ch) {
        cdp("Input.dispatchKeyEvent", { type: "char", text: ch });
      });
      break;
    case "key":
      for (var i = 0, n = Math.max(1, Math.min(200, num(m.n, 200))); i < n; i++) key(m.k);
      break;
    case "media":
      if (/^(toggle|-?10)$/.test(m.a)) media(m.a);
      break;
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
      leave(function() {
        cdp("Page.reload");
      });
      break;
    case "game":
      go(GAME);
      break;
    case "fav":
      if (!/^https?:/.test(st.url) || st.url === HOME || st.url === GAME) break;
      var had = cfg.favs.length;
      cfg.favs = cfg.favs.filter(function(f) {
        return f.u !== st.url;
      });
      if (cfg.favs.length === had) cfg.favs.push({ t: (st.title || hostOf(st.url)).slice(0, 60), u: st.url });
      cfg.favs = cfg.favs.slice(-40);
      save();
      push();
      break;
    case "clear":
      cfg.recent = [];
      save();
      push();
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
function state() {
  var h = st.url === HOME || !st.url;
  return { state: { on: !!conn, home: h, url: h ? "" : st.url, title: st.title, loading: st.loading, typing: st.typing, fav: cfg.favs.some(function(f) {
    return f.u === st.url;
  }), favs: cfg.favs, recent: cfg.recent, ver: VER, upd: upd ? upd.ver : "" } };
}
function push() {
  if (!pushT) pushT = setTimeout(function() {
    pushT = null;
    send(state());
  }, 120);
}
function paired() {
  if (st.url === HOME) page("document.body.className='" + (phones.length ? "on" : "") + "'");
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
var game = tabu(function() {
  var base = "http://" + lanIp() + ":" + PORT + "/t", q = qrcode(0, "M");
  q.addData(base);
  q.make();
  return { addr: base.slice(7), svg: q.createSvgTag({ cellSize: 8, margin: 8, scalable: true }) };
});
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
  var base = "http://" + lanIp() + ":" + PORT + "/", q = qrcode(0, "M");
  q.addData(base + "#" + cfg.code);
  q.make();
  return { addr: base.replace(/^http:\/\/|\/$/g, ""), svg: q.createSvgTag({ cellSize: 8, margin: 16, scalable: true }) };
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
  var tiles = '<a href="/tabu"><b style="background:#c8302b">T</b><span>Tabu</span></a>' + cfg.favs.slice(0, 11).map(function(f) {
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
  if (p === "/t") return out(200, "text/html", gameHtml);
  if (p === "/tabu" && local(req)) return out(200, "text/html", gameTvHtml);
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
    if (!ok && m.oyun) {
      if (m.oyun === "tv") {
        if (local(req)) game.tv(c);
      } else game.join(c, m);
      return;
    }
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
      c.send(JSON.stringify(state()));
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
    if (ok) setTimeout(paired, 4e3);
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
  game.stop();
  clearTimeout(saveT);
  clearTimeout(hoverT);
  clearTimeout(stepT);
  if (conn) {
    if (scriptId) cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptId });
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
  game.ping();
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
