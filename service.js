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
      function frame2(op, data) {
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
          sock.write(frame2(op, data));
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
      version: "2.0.11",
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
      var log = console.debug.bind(console), str = JSON.stringify, top = false;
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
      function root() {
        return document.documentElement;
      }
      var siteHost = location.hostname;
      if (!top) try {
        var up = location.ancestorOrigins;
        if (up && up.length) siteHost = up[up.length - 1].replace(/^\w+:\/\/|:\d+$/g, "");
      } catch (e) {
      }
      function off() {
        return !cfg2.ad || cfg2.allow.indexOf(siteHost.replace(/^www\./, "")) >= 0;
      }
      var api = {}, cur = null, zoom = 1, hideT, toastEl, toastT;
      Object.defineProperty(window, K2, { value: api, enumerable: false });
      function host() {
        var f = document.fullscreenElement || document.webkitFullscreenElement;
        return f && f.tagName !== "VIDEO" && f.tagName !== "IFRAME" ? f : root();
      }
      api.cursor = function(x, y) {
        if (!root()) return;
        if (!cur) {
          cur = document.createElement("div");
          cur.style.cssText = 'all:initial;position:fixed!important;left:0;top:0;will-change:transform;contain:strict;z-index:2147483647!important;pointer-events:none!important;width:34px;height:34px;transition:opacity .3s;background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><path d="M3 2v25l7-6 4 10 5-2-4-10h9z" fill="#fff" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/></svg>') + '") no-repeat';
        }
        var h = host();
        if (cur.parentNode !== h) h.appendChild(cur);
        cur.style.transform = "translate3d(" + (x - 3) / zoom + "px," + (y - 2) / zoom + "px,0)";
        if (cur.style.opacity !== "1") cur.style.opacity = 1;
        clearTimeout(hideT);
        hideT = setTimeout(function() {
          cur.style.opacity = 0;
        }, 4e3);
      };
      api.zoom = function(z) {
        zoom = z;
        if (root()) root().style.zoom = z === 1 ? "" : z;
      };
      api.scroll = function(x, y, dy) {
        var e = document.elementFromPoint(x, y);
        while (e && e !== document.body && e !== root()) {
          if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) {
            var b = e.scrollTop;
            e.scrollTop += dy;
            if (e.scrollTop !== b) return;
          }
          e = e.parentElement;
        }
        window.scrollBy(0, dy);
      };
      api.click = function(x, y) {
        var e = document.elementFromPoint(x, y);
        if (!e) return;
        ["mousedown", "mouseup"].forEach(function(t) {
          e.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y }));
        });
        if (e.focus) e.focus();
        e.click();
      };
      api.toast = function(t) {
        if (!root()) return;
        if (!toastEl) {
          toastEl = document.createElement("div");
          toastEl.style.cssText = "all:initial;position:fixed;left:50%;bottom:6%;transform:translateX(-50%);z-index:2147483647;pointer-events:none;background:#10201d;color:#fff;font:600 26px sans-serif;padding:16px 28px;border-radius:14px";
        }
        host().appendChild(toastEl);
        toastEl.textContent = t;
        toastEl.style.display = "block";
        clearTimeout(toastT);
        toastT = setTimeout(function() {
          toastEl.style.display = "none";
        }, 2200);
      };
      api.note = function(t) {
        var f = document.fullscreenElement || document.webkitFullscreenElement;
        if (f && f.tagName === "IFRAME" || !top && !f) return;
        api.toast(t);
      };
      function findNext() {
        var links = [].slice.call(document.querySelectorAll("a[href]")), here = location.href.split("#")[0], want = "";
        var m = /^(.*(?:b(?:o|ö|%C3%B6)l(?:u|ü|%C3%BC)m|episode|ep)[-_\/=]?)(\d+)(.*)$/i.exec(here) || /^(.*\d+[-_.](?:sezon|season)[-_\/])(\d+)([-_.](?:b(?:o|ö|%C3%B6)l(?:u|ü|%C3%BC)m|episode).*)$/i.exec(here);
        if (!m) m = /^(.*[-_\/])(\d+)([-_.]?(?:b(?:o|ö|%C3%B6)l(?:u|ü|%C3%BC)m|episode).*)$/i.exec(here);
        if (m) {
          var n = String(+m[2] + 1);
          while (n.length < m[2].length) n = "0" + n;
          want = (m[1] + n + m[3]).replace(/\/$/, "");
          var hit = links.filter(function(a) {
            return a.href.split("#")[0].replace(/\/$/, "") === want;
          })[0];
          if (hit) return hit;
        }
        var ok = function(e) {
          var t = [e.textContent, e.title, e.getAttribute("aria-label")].join(" ").replace(/\s+/g, " ").trim();
          return t.length < 90 && /sonraki\s*b[öo]l[üu]m|next\s*episode/i.test(t);
        };
        var l = links.filter(function(a) {
          return /^https?:$/.test(a.protocol) && a.hostname === location.hostname && a.href.split("#")[0] !== here && (ok(a) || a.rel === "next" && m);
        })[0];
        return l || [].filter.call(document.querySelectorAll("button,[role=button]"), function(b) {
          return ok(b) && !b.disabled;
        })[0] || null;
      }
      api.hasNext = function() {
        return !!findNext();
      };
      api.next = function() {
        var e = findNext();
        if (!e) return false;
        if (e.tagName === "A") location.href = e.href;
        else e.click();
        return true;
      };
      api.media = function(a) {
        var best = null, size = 0;
        [].forEach.call(document.querySelectorAll("video"), function(v2) {
          var r = v2.getBoundingClientRect(), s = r.width * r.height * (v2.paused ? 1 : 4);
          if (s > size) {
            size = s;
            best = v2;
          }
        });
        if (!best) return false;
        var v = best, p;
        if (a === "toggle") a = v.paused ? "play" : "pause";
        if (a === "play") {
          p = v.play();
          if (p && p.catch) p.catch(function() {
          });
        } else if (a === "pause") v.pause();
        else if (a[0] === "@") v.currentTime = Math.max(0, Math.min((v.duration || 1e9) - 0.5, Number(a.slice(1))));
        else if (a === "v+" || a === "v-") {
          v.muted = false;
          v.volume = Math.max(0, Math.min(1, Math.round((v.volume + (a === "v+" ? 0.1 : -0.1)) * 10) / 10));
          api.note("Video sesi %" + Math.round(v.volume * 100));
        } else if (a[0] === "x") v.playbackRate = Number(a.slice(1));
        else if (a === "mute") v.muted = !v.muted;
        else if (a === "full") {
          if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
          else {
            p = (v.requestFullscreen || v.webkitRequestFullscreen).call(v);
            if (p && p.catch) p.catch(function() {
            });
          }
        } else v.currentTime = Math.max(0, v.currentTime + Number(a));
        return true;
      };
      function typing(e) {
        return e && (e.isContentEditable || e.tagName === "TEXTAREA" || e.tagName === "INPUT" && !/^(button|submit|checkbox|radio|image|reset|file|range|color)$/.test(e.type));
      }
      var arrows = { 37: [-1, 0], 38: [0, -1], 39: [1, 0], 40: [0, 1] };
      var keys = { 415: "play", 19: "pause", 10252: "toggle", 413: "pause", 412: "-10", 417: "10", 406: "full" };
      var run2 = 0;
      window.addEventListener("keydown", function(ev) {
        var k = ev.keyCode, t = typing(document.activeElement), stop = true;
        if (arrows[k] && !(t && (k === 37 || k === 39))) {
          if (t) document.activeElement.blur();
          run2 = ev.repeat ? Math.min(run2 + 1, 14) : 0;
          tell({ t: "move", x: arrows[k][0] * (14 + run2 * 5), y: arrows[k][1] * (14 + run2 * 5) });
        } else if (k === 13 && !t) {
          if (!ev.repeat) tell({ t: "click" });
        } else if (k === 10009) tell({ t: "back" });
        else if (k === 404) tell({ t: "home" });
        else if (k === 405) tell({ t: "pair" });
        else if (k === 403) tell({ t: "ad" });
        else if (keys[k]) tell({ t: "media", a: keys[k] });
        else stop = false;
        if (stop) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
        }
      }, true);
      window.addEventListener("focusin", function(e) {
        tell({ t: "focus", v: !!typing(e.target) });
      }, true);
      window.addEventListener("focusout", function() {
        tell({ t: "focus", v: false });
      }, true);
      if (top) {
        api.exit = function() {
          try {
            tizen.application.getCurrentApplication().exit();
          } catch (e) {
          }
        };
        var poster = function() {
          var m = document.querySelector('meta[property="og:image"],meta[name="og:image"],meta[name="twitter:image"],link[rel="image_src"],[itemprop="image"]');
          var u = m && (m.content || m.href || m.src), v = document.querySelector("video[poster]");
          if (!u && v) u = v.poster;
          if (!u) return "";
          var a = document.createElement("a");
          a.href = u;
          return /^https?:$/.test(a.protocol) && a.href.length < 1e3 ? a.href : "";
        };
        var ready = function() {
          tell({ t: "ready", w: innerWidth, h: innerHeight, title: document.title, art: poster(), z: cfg2.easy || 0 });
        };
        document.addEventListener("DOMContentLoaded", ready);
        window.addEventListener("load", ready);
        window.addEventListener("resize", ready);
      }
      window.alert = function(s) {
        api.toast(String(s));
        tell({ t: "alert", s: String(s) });
      };
      var main = null, posT = null, subStyle = null, sub = cfg2.sub || { size: 100, bg: "auto" }, delay = 0;
      function big() {
        var best = null, size = 0;
        [].forEach.call(document.querySelectorAll("video"), function(v) {
          var r = v.getBoundingClientRect(), s = r.width * r.height;
          if (s > size && r.width >= 300 && !v.hasAttribute("data-tvreklam")) {
            size = s;
            best = v;
          }
        });
        return best;
      }
      function jw() {
        try {
          var p = window.jwplayer && window.jwplayer();
          return p && p.getCaptionsList && p.getCaptionsList().length > 1 ? p : null;
        } catch (e) {
          return null;
        }
      }
      function tracks(v) {
        var out = [];
        for (var i = 0; i < v.textTracks.length; i++) {
          var t = v.textTracks[i];
          if (/subtitles|captions/.test(t.kind)) out.push(t);
        }
        return out;
      }
      function pos2() {
        clearTimeout(posT);
        var v = main && main.isConnected ? main : big();
        if (!v) return;
        if (!(v.duration > 125 || v.duration === Infinity)) {
          if (!(v.duration > 20) || v.hasAttribute("data-tvreklam")) return;
          if (v.currentTime < 3 && main !== v) {
            if (!v.paused) posT = setTimeout(pos2, 1500);
            return;
          }
        }
        main = v;
        var p = jw(), list, on = -1;
        if (p) {
          list = p.getCaptionsList().slice(1).map(function(c) {
            return c.label || "Altyaz\u0131";
          });
          on = p.getCurrentCaptions() - 1;
        } else list = tracks(v).map(function(t, i) {
          if (t.mode === "showing") on = i;
          return t.label || t.language || "Altyaz\u0131 " + (i + 1);
        });
        tell({ t: "pos", c: Math.round(v.currentTime * 10) / 10, d: v.duration === Infinity ? 0 : Math.round(v.duration), p: v.paused, r: v.playbackRate, subs: list.slice(0, 30), on });
        if (!v.paused) posT = setTimeout(pos2, 1e4);
      }
      ["play", "playing", "pause", "seeked", "ratechange", "durationchange"].forEach(function(n) {
        document.addEventListener(n, function(e) {
          if (e.target.tagName === "VIDEO") {
            clearTimeout(posT);
            posT = setTimeout(pos2, 150);
          }
        }, true);
      });
      function shift(v) {
        tracks(v).forEach(function(t) {
          if (!t.cues) return;
          for (var i = 0; i < t.cues.length; i++) {
            var c = t.cues[i], had = c.tvKay || 0;
            if (had === delay) continue;
            c.startTime += delay - had;
            c.endTime += delay - had;
            c.tvKay = delay;
          }
        });
      }
      function dress() {
        if (!root()) return;
        if (!subStyle) subStyle = document.createElement("style");
        if (subStyle.parentNode !== root()) root().appendChild(subStyle);
        var k = sub.size / 100, bg = sub.bg === "yok" ? "transparent" : sub.bg === "koyu" ? "rgba(0,0,0,.8)" : "", css2 = "";
        var shade = sub.bg === "yok" ? "text-shadow:0 0 6px #000,0 2px 4px #000,0 0 2px #000!important;" : "";
        var box = ".jw-text-track-cue,.vjs-text-track-cue>div,.plyr__caption,.art-subtitle,.art-subtitle p,.shaka-text-container span,.fp-captions p";
        if (sub.size !== 100) {
          css2 += "::cue{font-size:" + sub.size + "%!important}";
          css2 += ".jw-text-track-cue,.vjs-text-track-cue>div,.plyr__caption,.art-subtitle,.shaka-text-container span,.fp-captions p{zoom:" + k + "!important}";
        }
        if (bg) css2 += "::cue{background:" + bg + "!important;" + shade + "}" + box + "{background:" + bg + "!important;" + shade + "}";
        subStyle.textContent = css2;
      }
      if (sub.size !== 100 || sub.bg !== "auto") document.addEventListener("playing", dress, true);
      setInterval(function() {
        if (delay && main) shift(main);
      }, 3e3);
      api.sub = function(o) {
        if (o.size) sub.size = o.size;
        if (o.bg) sub.bg = o.bg;
        if (o.size || o.bg) dress();
        var v = main && main.isConnected ? main : big();
        if (!v) return false;
        if (o.delay !== void 0) {
          delay = o.delay;
          shift(v);
        }
        if (o.on !== void 0) {
          var p = jw();
          if (p) p.setCurrentCaptions(o.on + 1);
          else tracks(v).forEach(function(t, i) {
            t.mode = i === o.on ? "showing" : "disabled";
          });
          setTimeout(pos2, 200);
        }
        return true;
      };
      var busy2 = false, calmEl = null, beat = null;
      api.calm = function(on) {
        busy2 = on;
        if (off()) return;
        if (on) [].forEach.call(document.querySelectorAll("video"), function(v) {
          if (v.loop && v.muted && !v.controls && !v.paused && !(v.duration > 125)) {
            try {
              v.pause();
              [].forEach.call(v.querySelectorAll("source"), function(s) {
                s.parentNode.removeChild(s);
              });
              v.removeAttribute("src");
              v.load();
            } catch (e) {
            }
          }
        });
        if (cfg2.easy) return;
        if (on && !calmEl && root()) {
          calmEl = document.createElement("style");
          calmEl.textContent = "*,*::before,*::after{animation-play-state:paused!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}";
          root().appendChild(calmEl);
        } else if (!on && calmEl) {
          calmEl.remove();
          calmEl = null;
        }
      };
      var last = null, stalls = 0;
      document.addEventListener("waiting", function(e) {
        if (e.target.tagName === "VIDEO" && !e.target.seeking && e.target.currentTime > 1) stalls++;
      }, true);
      function measure(v) {
        var q = v.getVideoPlaybackQuality ? v.getVideoPlaybackQuality() : { totalVideoFrames: v.webkitDecodedFrameCount || 0, droppedVideoFrames: v.webkitDroppedFrameCount || 0 };
        var ahead = 0;
        for (var i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime + 0.5 && v.buffered.end(i) > v.currentTime) ahead = v.buffered.end(i) - v.currentTime;
        var n = { f: q.totalVideoFrames, d: q.droppedVideoFrames, s: stalls, c: v.currentTime, t: Date.now(), v }, o = last && last.v === v ? last : null;
        last = n;
        return { h: v.videoHeight, a: Math.round(ahead), d: o && n.f > o.f ? Math.round(100 * (n.d - o.d) / (n.f - o.f)) : 0, s: o ? n.s - o.s : 0, live: v.duration === Infinity, can: choice && !low, lv: levels.length > 1 ? levels : heightsNow() };
      }
      var said = false;
      var check = function() {
        var cur2 = [].filter.call(document.querySelectorAll("video"), function(v) {
          return !v.paused && !v.ended && v.getBoundingClientRect().width >= 300 && !(v.duration < 20) && !(v.loop && v.muted);
        })[0], on = !!cur2;
        if (on || said) tell({ t: "playing", v: on, m: on ? measure(cur2) : null });
        said = on;
        clearInterval(beat);
        beat = on ? setInterval(check, 5e3) : null;
      };
      document.addEventListener("ended", function(e) {
        if (e.target.tagName === "VIDEO" && e.target.duration > 300) tell({ t: "ended" });
      }, true);
      ["playing", "pause", "ended", "emptied"].forEach(function(n) {
        document.addEventListener(n, function(e) {
          if (e.target && e.target.tagName === "VIDEO") setTimeout(check, 100);
        }, true);
      });
      var tube = /(^|\.)(youtube(-nocookie)?\.com|youtu\.be)$/.test(location.hostname), skipAds = !off() && !tube, noAds = skipAds && !cfg2.easy;
      var adMark = function() {
        return null;
      };
      var EMPTY = '<VAST version="3.0"></VAST>';
      function isVast(s) {
        return typeof s === "string" && s.length < 2e6 && /^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)?<(VAST|vmap:VMAP|VMAP)[\s>]/i.test(s.slice(0, 2e3));
      }
      if (skipAds) {
        var rx = noAds && Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "responseXML");
        if (rx && rx.get) Object.defineProperty(XMLHttpRequest.prototype, "responseXML", { configurable: true, enumerable: true, get: function() {
          var d = rx.get.call(this), n = d && d.documentElement && d.documentElement.nodeName;
          return n && /^(vmap:)?(VAST|VMAP)$/i.test(n) ? new DOMParser().parseFromString(EMPTY, "text/xml") : d;
        } });
        var small = function(e) {
          var r = e.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && r.width < 700 && r.height < 200;
        };
        var near = function(v) {
          var b = v, i = 0;
          var r = v.getBoundingClientRect(), most = r.width * r.height * 1.6;
          while (b.parentElement && b.parentElement !== document.body && b.parentElement !== root() && i++ < 5) {
            var q = b.parentElement.getBoundingClientRect();
            if (most && q.width * q.height > most) break;
            b = b.parentElement;
          }
          return b;
        };
        var adSay = /reklam|\badvert|\bad\s*(\d|will|ends)|sponsor/i, skipSay = /reklam[ıi]?\s*(geç|atla|kapat)|skip\s*(this\s*)?ad|^\s*(geç|atla|skip)\s*[»>›]*\s*$/i;
        var adNow = function(v) {
          return v.duration > 3 && v.duration <= 125 ? adMark(v) : null;
        };
        adMark = function(v) {
          if (v.duration > 125 || v.loop) return null;
          var b = near(v), hit = /(jw-flag-ads|vjs-ad-(playing|loading)|ima-ad|fluid_.*ad|plyr--ads|ad-(playing|active|showing))/.test(b.className + " " + (v.parentElement ? v.parentElement.className : ""));
          var skip = null;
          [].forEach.call(b.querySelectorAll("button,a,div,span,p"), function(e) {
            if (e.children.length > 3) return;
            var t = (e.textContent || "").trim();
            if (!t || t.length > 70 || !small(e)) return;
            if (skipSay.test(t)) {
              skip = e;
              hit = true;
            } else if (adSay.test(t)) hit = true;
          });
          return hit ? { skip } : null;
        };
        var adSeen = null, jumped = { src: "", n: 0 };
        var fresh = true, adList = [], soft = !!cfg2.easy;
        var calmBack = function(v) {
          var loud = v.getAttribute("data-tvreklam") === "sesli", was = !v.paused;
          v.removeAttribute("data-tvreklam");
          v.playbackRate = 1;
          v.muted = !loud;
          if (loud) setTimeout(function() {
            if (v.paused && was) {
              v.muted = true;
              var p = v.play();
              if (p && p.catch) p.catch(function() {
              });
            }
          }, 300);
        };
        var chase = function(v) {
          if (v.loop) return;
          clearInterval(v[K2]);
          var n = 0, idleN = 0, adT;
          adT = setInterval(function() {
            if (++n > 120 || !v.isConnected || v.paused && n > 20) return clearInterval(adT);
            var a = adNow(v);
            if (!a) {
              if (n > 12) clearInterval(adT);
              return;
            }
            if (v.ended) {
              if (!soft && ++idleN > 5) {
                soft = true;
                n = 0;
                v.playbackRate = 1;
                v.currentTime = 0;
                var p = v.play();
                if (p && p.catch) p.catch(function() {
                });
              }
              return;
            }
            if (fresh) {
              fresh = false;
              if (adList.indexOf(v.currentSrc) >= 0 || adList.length >= 2) soft = true;
              adList.push(v.currentSrc);
            }
            if (adSeen !== v.currentSrc) {
              adSeen = v.currentSrc;
              tell({ t: "hidden", n: 1 });
            }
            if (!v.hasAttribute("data-tvreklam")) v.setAttribute("data-tvreklam", v.muted ? "sessiz" : "sesli");
            v.muted = true;
            if (soft) {
              if (v.playbackRate !== 1) v.playbackRate = 1;
            } else {
              if (jumped.src !== v.currentSrc) jumped = { src: v.currentSrc, n: 0 };
              try {
                v.playbackRate = 16;
                if (!v.seeking && jumped.n < 2 && v.duration - v.currentTime > 1) {
                  jumped.n++;
                  v.currentTime = v.duration - 0.4;
                }
              } catch (e) {
              }
            }
            if (a.skip && !a.skip.disabled) {
              tell({ t: "skip" });
              a.skip.click();
            }
          }, 400);
          Object.defineProperty(v, K2, { value: adT, configurable: true, writable: true, enumerable: false });
        };
        ["loadedmetadata", "playing"].forEach(function(n) {
          document.addEventListener(n, function(e) {
            var v = e.target;
            if (v.tagName !== "VIDEO") return;
            if (n === "loadedmetadata" && !v.loop) fresh = true;
            if (v.duration > 125 && v.hasAttribute("data-tvreklam") || v.hasAttribute("data-tvreklam") && v.currentSrc !== jumped.src && !adNow(v)) calmBack(v);
            if (v.duration > 3 && v.duration <= 125) chase(v);
          }, true);
        });
      }
      function cut1() {
        try {
          return localStorage.getItem("tvkirp") === "1";
        } catch (e) {
          return false;
        }
      }
      var store = null, low = false, choice = false;
      try {
        store = window.sessionStorage;
        low = store.getItem("tv720") === "1";
      } catch (e) {
      }
      var levels = [], auto = cfg2.q === "auto";
      if (cfg2.q && !cfg2.easy) {
        var limit = auto ? low ? 720 : 1080 : Number(cfg2.q), exact = !auto && cut1();
        var trim = function(s) {
          if (noAds && isVast(s)) {
            tell({ t: "hidden", n: 1 });
            return EMPTY;
          }
          if (typeof s !== "string" || s.slice(0, 7) !== "#EXTM3U" || s.indexOf("#EXT-X-STREAM-INF") < 0) return s;
          var L = s.split("\n"), keep2 = [], cut = 0, ok = 0, hi = 0, lo = 0, hs2 = [];
          s.replace(/#EXT-X-STREAM-INF[^\n]*RESOLUTION=\d+x(\d+)/g, function(a, h) {
            if (hs2.indexOf(+h) < 0) hs2.push(+h);
            return a;
          });
          hs2.sort(function(a, b) {
            return b - a;
          });
          if (hs2.length > 1) levels = hs2;
          var best = hs2.filter(function(h) {
            return h <= limit;
          })[0] || hs2[hs2.length - 1];
          for (var i = 0; i < L.length; i++) {
            var inf = L[i].indexOf("#EXT-X-STREAM-INF") === 0, m = inf && /RESOLUTION=\d+x(\d+)/.exec(L[i]);
            if (m) {
              if (Number(m[1]) > 720) hi++;
              else lo++;
            }
            if (m && (exact ? Number(m[1]) !== best : auto && Number(m[1]) > limit)) {
              cut++;
              i++;
              while (i < L.length && (!L[i].trim() || L[i][0] === "#")) i++;
              continue;
            }
            if (inf) ok++;
            keep2.push(L[i]);
          }
          if (hi && lo) choice = true;
          return cut && ok ? keep2.join("\n") : s;
        };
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
      function engine2() {
        try {
          var p = window.jwplayer && window.jwplayer();
          if (p && p.getQualityLevels && p.getQualityLevels().length > 1) return { jw: p };
        } catch (e) {
        }
        var isHls = function(o2) {
          try {
            return o2 && typeof o2 === "object" && Array.isArray(o2.levels) && o2.levels.length > 1 && "currentLevel" in o2 && "autoLevelCapping" in o2;
          } catch (e) {
            return false;
          }
        };
        var v = main || last && last.v, pool = [window, v, v && v.parentElement, window.player, window.art, window.dp, window.plyr], i, k;
        try {
          if (window.videojs && window.videojs.getAllPlayers) window.videojs.getAllPlayers().forEach(function(p2) {
            pool.push(p2);
            var t = p2.tech && p2.tech(true);
            if (t) pool.push(t);
            if (p2.qualityLevels) {
              var q = p2.qualityLevels();
              if (q && q.length > 1) pool.vjs = q;
            }
          });
        } catch (e) {
        }
        for (i = 0; i < pool.length; i++) {
          var o = pool[i];
          if (!o) continue;
          if (isHls(o)) return { hls: o };
          try {
            k = Object.keys(o);
          } catch (e) {
            continue;
          }
          for (var n = 0; n < k.length && n < 2e3; n++) {
            var x;
            try {
              x = o[k[n]];
            } catch (e) {
              continue;
            }
            if (isHls(x)) return { hls: x };
            try {
              if (x && typeof x === "object" && x !== window && (x.plugins && isHls(x.plugins.hls) || isHls(x.hls))) return { hls: isHls(x.hls) ? x.hls : x.plugins.hls };
            } catch (e) {
            }
          }
        }
        return pool.vjs ? { vjs: pool.vjs } : null;
      }
      function heightsNow() {
        var g = engine2();
        return g ? heights(g).filter(function(h, i, a) {
          return h && a.indexOf(h) === i;
        }).sort(function(a, b) {
          return b - a;
        }) : [];
      }
      function heights(g) {
        if (g.hls) return g.hls.levels.map(function(l) {
          return l.height || 0;
        });
        if (g.vjs) return [].map.call(g.vjs, function(l) {
          return l.height || 0;
        });
        return g.jw.getQualityLevels().map(function(l) {
          return Number((/(\d{3,4})\s*p?/i.exec(l.label || "") || [])[1]) || 0;
        });
      }
      function steer(h, top2) {
        var g = engine2();
        if (!g) return false;
        var hs2 = heights(g), want = h || top2, best = -1, i;
        for (i = 0; i < hs2.length; i++) if (hs2[i] && hs2[i] <= want && (best < 0 || hs2[i] > hs2[best])) best = i;
        if (best < 0) return false;
        if (h && hs2[best] !== h && levels.indexOf(h) >= 0) return false;
        try {
          if (g.hls) {
            g.hls.autoLevelCapping = h ? -1 : best;
            if (h) g.hls.nextLevel = best;
            else g.hls.nextLevel = -1;
          } else if (g.vjs) for (i = 0; i < hs2.length; i++) g.vjs[i].enabled = h ? i === best : hs2[i] <= hs2[best];
          else g.jw.setCurrentQuality(h || top2 < 1080 ? best : 0);
        } catch (e) {
          return false;
        }
        return true;
      }
      api.lower = function() {
        if (low || !choice) return false;
        if (steer(0, 720)) {
          low = true;
          try {
            store.setItem("tv720", "1");
          } catch (e) {
          }
          return "ok";
        }
        return keep(true);
      };
      var mends = 0;
      function mend(v) {
        if (!v.error || v.error.code !== 3 || !v.isConnected || mends > 1) return;
        mends++;
        var g = engine2(), at2 = v.currentTime, first = !low;
        if (mends === 1 && g && g.hls && g.hls.recoverMediaError) {
          if (steer(0, 720)) {
            low = true;
            try {
              store.setItem("tv720", "1");
            } catch (e) {
            }
          }
          tell({ t: "mend", v: "ok" });
          try {
            g.hls.recoverMediaError();
          } catch (e) {
          }
          setTimeout(function() {
            var p = v.play();
            if (p && p.catch) p.catch(function() {
            });
          }, 500);
          setTimeout(function() {
            mend(v);
          }, 8e3);
          return;
        }
        last = { v, c: at2 };
        tell({ t: "mend", v: (first || mends > 1) && choice && keep(true) || "" });
      }
      document.addEventListener("error", function(e) {
        var v = e.target;
        if (v.tagName === "VIDEO" && v.duration > 125) setTimeout(function() {
          mend(v);
        }, 4e3);
      }, true);
      api.quality = function(q) {
        var h = q === "auto" ? 0 : Number(q);
        low = false;
        try {
          store.removeItem("tv720");
        } catch (e) {
        }
        if (steer(h, 1080)) return "ok";
        return levels.length > 1 && keep(false);
      };
      function keep(down) {
        if (!last || !last.v || !store) return false;
        try {
          if (down) store.setItem("tv720", "1");
          localStorage.setItem("tvkirp", "1");
          if (last.v.duration !== Infinity) store.setItem("tvyer", JSON.stringify({ c: last.v.currentTime, d: last.v.duration, u: location.origin + location.pathname, t: Date.now() }));
        } catch (e) {
          return false;
        }
        return "yenile";
      }
      document.addEventListener("playing", function(e) {
        if (e.target.tagName === "VIDEO" && e.target.duration > 125 && (!auto || low)) setTimeout(function() {
          if (!auto || low) steer(auto ? 0 : Number(cfg2.q), low ? 720 : 1080);
        }, 800);
      }, true);
      var back2 = null;
      try {
        back2 = JSON.parse(store.getItem("tvyer"));
        store.removeItem("tvyer");
      } catch (e) {
      }
      if (back2 && back2.u === location.origin + location.pathname && Date.now() - back2.t < 18e4) {
        var resume = function(e) {
          var v = e.target;
          if (!back2 || v.tagName !== "VIDEO" || Math.abs(v.duration - back2.d) > 5) return;
          if (v.currentTime < back2.c - 5) v.currentTime = Math.max(0, back2.c - 2);
          back2 = null;
          var p = v.play();
          if (p && p.catch) p.catch(function() {
            tell({ t: "needplay" });
          });
        };
        ["loadedmetadata", "durationchange", "playing"].forEach(function(n) {
          document.addEventListener(n, resume, true);
        });
        setTimeout(function() {
          if (back2) tell({ t: "needplay" });
        }, 9e3);
      }
      if (cfg2.desk) {
        try {
          if (navigator.vendor !== "Google Inc.") Object.defineProperty(Navigator.prototype, "vendor", { configurable: true, get: function() {
            return "Google Inc.";
          } });
        } catch (e) {
        }
        try {
          if (!window.chrome) window.chrome = {};
        } catch (e) {
        }
      }
      var looks = 0, wish = null, wishAt = 0, saidStuck = false, moved = false;
      document.addEventListener("play", function(e) {
        if (e.target.tagName === "VIDEO" && wish !== e.target) {
          wish = e.target;
          wishAt = Date.now();
        }
      }, true);
      document.addEventListener("timeupdate", function(e) {
        if (!moved && e.target.tagName === "VIDEO" && e.target.currentTime > 1 && !(e.target.loop && e.target.muted) && e.target.getBoundingClientRect().width >= 300 && !adMark(e.target)) {
          moved = true;
          tell({ t: "moved" });
        }
      }, true);
      document.addEventListener("error", function(e) {
        if (e.target.tagName === "VIDEO") setTimeout(stuckNow, 1500);
      }, true);
      function spins(v) {
        var b = v;
        for (var i = 0; i < 4 && b.parentElement && b.parentElement !== document.body; i++) b = b.parentElement;
        return [].some.call(b.querySelectorAll('[class*="load"],[class*="spin"],[class*="buffer"]'), function(e) {
          var r = e.getBoundingClientRect(), c = getComputedStyle(e);
          return r.width >= 16 && r.width <= 400 && r.height >= 8 && c.visibility !== "hidden" && c.display !== "none" && Number(c.opacity) > 0.1;
        });
      }
      function stuckNow() {
        if (saidStuck || moved) return;
        var v = [].filter.call(document.querySelectorAll("video:not([data-tvgizli])"), function(x) {
          if (x.loop && x.muted) return false;
          for (var i = 0, b = x; b && b !== document.body && i < 4; i++, b = b.parentElement) {
            var r = b.getBoundingClientRect();
            if (r.width >= 300 && r.height >= 150) return true;
          }
          return false;
        })[0];
        if (v && ++looks % 4 === 0) {
          var M = window.MediaSource, yes = function(f) {
            try {
              return f() ? "+" : "-";
            } catch (e) {
              return "-";
            }
          };
          tell({ t: "vinfo", s: "video " + v.readyState + "/" + v.networkState + (v.paused ? " duruyor" : " bekliyor") + (v.error ? " hata " + v.error.code + " " + (v.error.message || "").slice(0, 100) : "") + ", kaynak " + ((v.currentSrc || v.src).split("?")[0].replace(/^(blob:|https?:\/\/)([^\/]*).*?([^\/]{0,24})$/, "$1$2 $3").slice(0, 80) || "yok") + ", mse" + yes(function() {
            return M.isTypeSupported('video/mp4;codecs="avc1.4d401f,mp4a.40.2"');
          }) + " hls" + yes(function() {
            return v.canPlayType("application/vnd.apple.mpegurl");
          }) + " krom" + (/Chrome\//.test(navigator.userAgent) ? "+" : "-") });
        }
        if (!v) {
          wishAt = 0;
          return;
        }
        var wants = !v.paused || v.autoplay || wish === v || v.error || spins(v);
        if (!wants || v.currentTime > 1 || v.readyState > 2 && !v.error) {
          wishAt = 0;
          return;
        }
        if (!wishAt) wishAt = Date.now();
        var ad = adMark(v);
        if ((ad || !v.error) && Date.now() - wishAt < (ad ? 3e4 : v.duration > 0 ? 45e3 : 2e4)) return;
        saidStuck = true;
        tell({ t: "stuck", r: v.readyState, n: v.networkState, e: v.error ? v.error.code + " " + (v.error.message || "").slice(0, 120) : "", s: (v.currentSrc || v.src || "").slice(0, 5) });
      }
      setInterval(stuckNow, 2e3);
      api.wait = function() {
        saidStuck = false;
        wishAt = Date.now() - 35e3;
      };
      var warmed = null;
      ["play", "durationchange"].forEach(function(n) {
        document.addEventListener(n, function(e) {
          var v = e.target;
          if (v.tagName === "VIDEO" && !v.paused && v.duration > 125 && !v.loop && warmed !== v.src) {
            warmed = v.src;
            tell({ t: "warm" });
          }
        }, true);
      });
      var scanMs = 0, scans = 0;
      api.why = function() {
        var box = function(e) {
          var r = e.getBoundingClientRect();
          return Math.round(r.width) + "x" + Math.round(r.height);
        };
        var addr = function(u) {
          var m = /^(blob:)?https?:\/\/([^\/?]*)[^?]*?([^\/?]{0,16})(\?|$)/.exec(u || "");
          return m ? (m[1] || "") + m[2] + " " + m[3] : u ? String(u).slice(0, 12) : "yok";
        };
        var o = [(top ? "SAYFA " : "\xC7ER\xC7EVE ") + location.hostname + " " + innerWidth + "x" + innerHeight + " " + document.readyState];
        [].slice.call(document.querySelectorAll("video"), 0, 6).forEach(function(v) {
          o.push("video " + box(v) + " " + v.readyState + "/" + v.networkState + (v.paused ? " duruyor" : " oynuyor") + " " + Math.round(v.currentTime) + "/" + Math.round(v.duration || 0) + (v.error ? " HATA " + v.error.code + " " + (v.error.message || "").slice(0, 80) : "") + (v.hasAttribute("data-tvgizli") ? " gizli" : "") + " " + addr(v.currentSrc || v.src));
        });
        [].slice.call(document.querySelectorAll("iframe"), 0, 6).forEach(function(f) {
          o.push("iframe " + box(f) + (f.closest("[data-tvgizli]") ? " gizli" : "") + " " + addr(f.src));
        });
        var t = document.body ? document.body.innerText.replace(/\s+/g, " ").trim() : "";
        if (!top && t) o.push("yaz\u0131: " + t.slice(0, 120));
        if (!top && !document.querySelector("video")) {
          var sc = document.querySelectorAll("script"), end = sc[sc.length - 1], html = root() ? root().outerHTML : "";
          o.push(Math.round(performance.now() / 1e3) + " sn, " + html.length + " harf, " + sc.length + " betik, son: " + (end ? end.src ? addr(end.src) : "g\xF6m\xFCl\xFC " + end.textContent.trim().slice(0, 60) : "yok"));
          o.push("sonu: " + html.replace(/\?[^"'\s]*/g, "?").replace(/\s+/g, " ").slice(-160));
        }
        if (!top || !window.Promise) return o.join(" | ");
        var olds = Object.getOwnPropertyNames(window).filter(function(k) {
          return /^_[0-9a-f]{16}$/.test(k);
        }).length;
        return new Promise(function(done) {
          var a = performance.now(), prev = a, n = 0, worst = 0;
          (function step() {
            var t2 = performance.now();
            worst = Math.max(worst, t2 - prev);
            prev = t2;
            n++;
            if (t2 - a < 1500) return requestAnimationFrame(step);
            o.push("HIZ " + Math.round(n / (t2 - a) * 1e3) + " kare/sn, en uzun tak\u0131lma " + Math.round(worst) + " ms, tarama " + scans + " kez, son " + scanMs + " ms, \xF6\u011Fe " + document.getElementsByTagName("*").length + ", beti\u011Fimiz " + olds + ", engelleme " + (off() ? "kapal\u0131" : "a\xE7\u0131k") + ", gizlenen " + document.querySelectorAll("[data-tvgizli]").length);
            done(o.join(" | "));
          })();
          setTimeout(function() {
            done(o.join(" | ") + " | HIZ \xF6l\xE7\xFClemedi, " + n + " kare");
          }, 4e3);
        });
      };
      function site(h) {
        return h.split(".").slice(/\.(com|net|org|gov|edu|co|gen|bel)\.[a-z]{2}$/.test(h) ? -3 : -2).join(".");
      }
      var realOpen = window.open;
      window.open = function(u) {
        var a = document.createElement("a");
        a.href = u || "about:blank";
        if (/^https?:$/.test(a.protocol) && (off() || site(a.hostname) === site(location.hostname))) {
          try {
            window.top.location.href = a.href;
          } catch (e) {
            location.href = a.href;
          }
          return window;
        }
        if (/^https?:$/.test(a.protocol) || !u) tell({ t: "popup" });
        return null;
      };
      try {
        window.open.toString = function() {
          return Function.prototype.toString.call(realOpen);
        };
      } catch (e) {
      }
      document.addEventListener("click", function(e) {
        var a = e.target;
        while (a && a.tagName !== "A") a = a.parentNode;
        if (a && a.target && a.target !== "_self" && a.target !== "_top" && a.target !== "_parent") a.target = "_top";
      }, true);
      if (!off()) {
        var css = 'ins.adsbygoogle,[id^="div-gpt-ad"],[id^="google_ads_iframe"],[id^="taboola-"],.taboola,.OUTBRAIN,[data-ad-slot],iframe[src*="doubleclick.net"],iframe[src*="googlesyndication"],.adsbox,.ad-banner,.ad-container,.ad-wrapper,.ad-slot,.advertisement,#reklam,.reklam,.reklam-alani,.reklamalani,.reklam-alan{display:none!important}';
        var put = function() {
          var s = document.createElement("style");
          s.textContent = css;
          (document.head || root()).appendChild(s);
        };
        if (root()) put();
        else document.addEventListener("DOMContentLoaded", put);
        var bad = /bahis|casino|kumar|rulet|deneme.?bonus|(^|[^a-z])(?!alphabet|tibet)[a-z]*bet([^a-z]|$)/i;
        var jump = /\/(go|out|git|reklam|ads?|banner|click|redirect|yonlendir)(\/|\?|$)|[?&](url|redirect|to)=http/i;
        var count = 0, timer = null;
        var kill = function(e) {
          e.style.setProperty("display", "none", "important");
          e.setAttribute("data-tvgizli", "");
          count++;
          [].forEach.call(e.tagName === "VIDEO" ? [e] : e.querySelectorAll("video"), function(v) {
            try {
              v.pause();
              v.setAttribute("data-tvgizli", "");
              v.removeAttribute("src");
              [].forEach.call(v.querySelectorAll("source"), function(s) {
                s.parentNode.removeChild(s);
              });
              v.load();
            } catch (x) {
            }
          });
        };
        var idle = function(v) {
          return !v.controls && (v.loop || v.muted || v.hasAttribute("muted"));
        };
        var outer = function(e) {
          var r = e.getBoundingClientRect(), p;
          while ((p = e.parentElement) && p !== document.body && p !== root()) {
            var q = p.getBoundingClientRect(), k = q.width * q.height;
            if (!k || k > r.width * r.height * 1.6 || p.querySelector("input,nav,ul,h1") || p.innerText.replace(/\s+/g, "").length > 40) break;
            e = p;
          }
          return e;
        };
        var edges = function() {
          [].forEach.call(document.querySelectorAll("img,video,iframe,canvas,object,embed"), function(e) {
            if (e.closest("[data-tvgizli],header,nav") || ours(e) || e.tagName === "VIDEO" && !idle(e)) return;
            var r = e.getBoundingClientRect();
            if (r.width < 100 || r.height < 40) return;
            var side = r.height / r.width >= 1.7 && r.height > innerHeight * 0.4 && (r.left < innerWidth * 0.05 || r.right > innerWidth * 0.95);
            var strip = r.width / r.height >= 3 && r.width >= 300 && r.bottom > innerHeight * 0.85 && r.top < innerHeight;
            if ((side || strip) && stuck2(e)) kill(outer(e));
          });
        };
        var offer = /(deneme|ho[şs]\s?geldin|yat[ıi]r[ıi]m|kay[ıi]p|slot|freebet)\s*bonus/i;
        var read = /* @__PURE__ */ new WeakSet(), plainA = /* @__PURE__ */ new WeakMap();
        var texts = function() {
          [].forEach.call(document.querySelectorAll("a[href]:not([data-tvgizli])"), function(a) {
            if (read.has(a)) return;
            var t = a.textContent;
            if (t) read.add(a);
            if (t.length < 160 && offer.test(t.replace(/İ/g, "i"))) kill(a);
          });
        };
        var stuck2 = function(e) {
          for (var i = 0; e && e !== document.body && i < 5; i++, e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) return true;
          return false;
        };
        var loose = function() {
          [].forEach.call(document.querySelectorAll("div,aside,section"), function(d) {
            if (d.hasAttribute("data-tvgizli")) return;
            var c = getComputedStyle(d);
            if (c.position !== "fixed" && c.position !== "sticky") return;
            var r = d.getBoundingClientRect(), area = r.width * r.height / (innerWidth * innerHeight);
            if (r.width < 100 || r.height < 60 || area > 0.4 || d.querySelector("video,input,nav,button[aria-label],ul") || d.closest("header,nav")) return;
            var pic = d.querySelector("img,iframe") || /url\(/.test(c.backgroundImage);
            if (!pic || d.innerText.replace(/\s+/g, "").length > 40) return;
            var side = r.height / r.width >= 1.7 && (r.left < innerWidth * 0.05 || r.right > innerWidth * 0.95);
            if (side || bad.test(d.innerHTML.replace(location.hostname, "").slice(0, 5e3))) kill(d);
          });
        };
        var rest = 400, scrolled = 0;
        window.addEventListener("scroll", function() {
          scrolled = Date.now();
        }, { passive: true, capture: true });
        var scan = function() {
          timer = null;
          if (Date.now() - scrolled < 500) return later();
          var began = Date.now();
          var before = count;
          [].forEach.call(document.querySelectorAll("a[href]:not([data-tvgizli])"), function(a) {
            var looked = plainA.get(a) || 0;
            if (looked > 2) return;
            var m = a.querySelector("img,video,picture,iframe");
            if (!m) plainA.set(a, looked + 1);
            var bg = !m && /url\(/.test(getComputedStyle(a).backgroundImage);
            if (!m && !bg || !/^https?:$/.test(a.protocol)) return;
            var r = (m || a).getBoundingClientRect();
            if (r.width < 160 || r.height < 24) return;
            var away = /^https?:$/.test(a.protocol) && site(a.hostname) !== site(location.hostname);
            var film = m && m.tagName === "VIDEO" && idle(m);
            var words = a.href + " " + a.title + " " + (m ? (m.currentSrc || m.src || "") + " " + (m.alt || "") : "");
            var wide = r.width / r.height >= 3, tall = r.height / r.width >= 1.7, spam = bad.test(words.replace(location.hostname, ""));
            var pinned = (away || spam || jump.test(a.href) || tall || wide) && stuck2(a) && !a.closest("header,nav");
            if ((wide || tall) && (away || spam || jump.test(a.href)) || away && (spam || film) || pinned) kill(a);
          });
          [].forEach.call(document.querySelectorAll("img:not([data-tvgizli])"), function(i) {
            var r = i.getBoundingClientRect();
            if (r.width >= 160 && r.height >= 24 && r.width / r.height >= 3 && bad.test(i.src.replace(location.hostname, "") + " " + i.alt)) kill(i);
          });
          loose();
          edges();
          texts();
          scans++;
          scanMs = Date.now() - began;
          rest = Math.min(8e3, Math.max(400, scanMs * 40));
          if (count > before) tell({ t: "hidden", n: count - before });
        };
        var later = function() {
          if (timer) return;
          timer = setTimeout(function() {
            if (busy2) {
              timer = null;
              return;
            }
            if (window.requestIdleCallback) requestIdleCallback(scan, { timeout: 1500 });
            else scan();
          }, rest);
        };
        if (top) {
          document.addEventListener("DOMContentLoaded", function() {
            [0, 1500, 4e3, 9e3, 18e3].forEach(function(ms) {
              setTimeout(later, ms);
            });
          });
          document.addEventListener("click", function() {
            setTimeout(later, 1e3);
          }, true);
        }
      }
      var hide = (cfg2.hide || {})[location.hostname] || [];
      if (cfg2.ad && hide.length) {
        var hs = function() {
          hide.forEach(function(q) {
            var s = document.createElement("style");
            s.textContent = q + "{display:none!important}";
            root().appendChild(s);
          });
        };
        if (root()) hs();
        else document.addEventListener("DOMContentLoaded", hs);
      }
      api.pick = function(x, y) {
        var e = document.elementFromPoint(x, y), a, q;
        if (!e || e === document.body || e === root()) return "";
        a = e.closest("a[href],iframe,ins");
        if (a) e = a;
        var r = e.getBoundingClientRect();
        if (r.width * r.height > innerWidth * innerHeight * 0.7 && e.tagName !== "IFRAME" && getComputedStyle(e).position !== "fixed") return "";
        var one = function(s) {
          try {
            return document.querySelectorAll(s).length === 1;
          } catch (x2) {
            return false;
          }
        };
        if (e.tagName === "A" && /^https?:$/.test(e.protocol) && e.hostname !== location.hostname) q = 'a[href*="//' + e.hostname + '"]';
        else if (e.id && one("#" + CSS.escape(e.id))) q = "#" + CSS.escape(e.id);
        else {
          var parts = [], n = e;
          while (n && n !== root()) {
            if (n.id && one("#" + CSS.escape(n.id))) {
              parts.unshift("#" + CSS.escape(n.id));
              break;
            }
            var i = 1, p = n;
            while (p = p.previousElementSibling) if (p.tagName === n.tagName) i++;
            parts.unshift(n.tagName.toLowerCase() + ":nth-of-type(" + i + ")");
            n = n.parentElement;
          }
          q = parts.join(">");
        }
        [].forEach.call(document.querySelectorAll(q), function(n2) {
          n2.style.setProperty("display", "none", "important");
        });
        return str({ h: location.hostname, q });
      };
      var rev = 1, watching = false;
      function ours(n) {
        return n === cur || n === toastEl;
      }
      function bump(l) {
        for (var i = 0; i < l.length; i++) {
          var m = l[i];
          if (ours(m.target)) continue;
          if (m.type === "childList") {
            var all = [].slice.call(m.addedNodes).concat([].slice.call(m.removedNodes));
            if (all.length && all.every(ours)) continue;
          }
          rev++;
          return;
        }
      }
      api.dom = function(have) {
        if (!root() || !document.body) return null;
        if (!watching) {
          watching = true;
          new MutationObserver(bump).observe(root(), { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "style", "src", "hidden", "open", "value"] });
          document.addEventListener("input", function() {
            rev++;
          }, true);
          document.addEventListener("load", function(e) {
            if (e.target.tagName === "LINK") rev++;
          }, true);
        }
        var o = { r: rev, w: innerWidth, h: innerHeight, x: Math.round(window.pageXOffset), y: Math.round(window.pageYOffset) };
        if (have === rev) return str(o);
        var t = Date.now(), copy2 = root().cloneNode(true), A = root().querySelectorAll("*"), B = copy2.querySelectorAll("*"), drop = [];
        for (var i = 0; i < A.length; i++) {
          var a = A[i], b = B[i], n = a.tagName;
          if (/^(SCRIPT|NOSCRIPT|TEMPLATE|BASE|META)$/.test(n) || ours(a) || a.hasAttribute("data-tvgizli") || n === "LINK" && a.rel !== "stylesheet") {
            drop.push(b);
            continue;
          }
          if (n === "STYLE") {
            try {
              if (a.sheet && !a.textContent.trim() && a.sheet.cssRules.length) b.textContent = [].map.call(a.sheet.cssRules, function(r2) {
                return r2.cssText;
              }).join("\n");
            } catch (e) {
            }
          } else if (n === "IMG") {
            b.removeAttribute("srcset");
            b.removeAttribute("loading");
            b.setAttribute("src", a.currentSrc || a.src);
          } else if (n === "SOURCE") drop.push(b);
          else if (n === "INPUT" && a.type !== "password" && a.type !== "file") {
            b.setAttribute("value", a.value);
            if (a.checked) b.setAttribute("checked", "");
          } else if (n === "INPUT") b.setAttribute("value", a.type === "password" ? a.value.replace(/./g, "\u2022") : "");
          else if (n === "TEXTAREA") b.textContent = a.value;
          else if (/^(IFRAME|VIDEO|CANVAS|OBJECT|EMBED)$/.test(n)) {
            var r = a.getBoundingClientRect(), d = document.createElement("div"), c = getComputedStyle(a);
            if (r.width < 2 || r.height < 2) {
              drop.push(b);
              continue;
            }
            d.style.cssText = "width:" + r.width + "px;height:" + r.height + "px;position:" + c.position + ";left:" + c.left + ";top:" + c.top + ";right:" + c.right + ";bottom:" + c.bottom + ";margin:" + c.margin + ";z-index:" + c.zIndex + ";float:" + c.cssFloat + ";display:" + (c.display === "inline" ? "inline-block" : c.display);
            d.className = b.className;
            if (r.width >= 100 && r.height >= 40 && n !== "CANVAS") {
              d.setAttribute("data-tvvideo", "");
              if (a.poster) d.style.backgroundImage = 'url("' + a.poster.replace(/"/g, "%22") + '")';
            }
            b.parentNode.replaceChild(d, b);
          }
          if (a.scrollTop > 0 && n !== "BODY") b.setAttribute("data-tvkay", Math.round(a.scrollTop));
        }
        drop.forEach(function(e) {
          if (e.parentNode) e.parentNode.removeChild(e);
        });
        [].forEach.call(copy2.querySelectorAll("*"), function(e) {
          for (var i2 = e.attributes.length - 1; i2 >= 0; i2--) if (/^on/i.test(e.attributes[i2].name)) e.removeAttribute(e.attributes[i2].name);
        });
        var hd = copy2.querySelector("head") || copy2.insertBefore(document.createElement("head"), copy2.firstChild), bs = document.createElement("base");
        bs.setAttribute("href", document.baseURI);
        hd.insertBefore(bs, hd.firstChild);
        o.html = (document.compatMode === "CSS1Compat" ? "<!DOCTYPE html>" : "") + copy2.outerHTML;
        o.ms = Date.now() - t;
        if (o.html.length > 3e6) return null;
        return str(o);
      };
      Object.freeze(api);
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
    module2.exports = "<!DOCTYPE html>\n<html lang=\"tr\"><head><meta charset=\"utf-8\"><title>TV Taray\u0131c\u0131</title>\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#000000\">\n<meta name=\"apple-mobile-web-app-capable\" content=\"yes\"><meta name=\"mobile-web-app-capable\" content=\"yes\"><meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black\">\n<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700;800&display=swap\" media=\"print\" onload=\"this.media='all'\">\n<style>\n:root{--s1:#131315;--s2:#1a1a1d;--s3:#2b2b30;--mu:#b0b0b8;--ac:#ff2d46}\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\nhtml,body{height:100%;margin:0;overscroll-behavior:none;overflow:hidden;background:#000}\nbody{color:#fff;font:16px/1.35 'Hanken Grotesk',system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;height:100dvh}\nbutton,input{font:inherit;color:inherit;border:0;margin:0;background:none;padding:0}\nbutton{display:flex;align-items:center;justify-content:center;gap:10px;min-height:44px;touch-action:manipulation;user-select:none;-webkit-user-select:none;transition:opacity .1s,transform .1s}\nbutton:active{opacity:.55}button:focus-visible{outline:2px solid #fff;outline-offset:2px}\ninput{width:100%;min-width:0;min-height:52px;padding:0 16px;border-radius:8px;background:var(--s2);outline:0}input:focus{box-shadow:inset 0 0 0 2px #fff}input::placeholder{color:var(--mu)}\nsvg{width:26px;height:26px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n[hidden]{display:none!important}h1,h2,p{margin:0}\n.ac{background:#fff;color:#000;font-weight:700;border-radius:8px;padding:0 18px}\n.ik{width:48px;height:48px;flex:none}\n.vw{flex:1;min-height:0;position:relative}\n/* Ana sayfa */\n#home{overflow-y:auto;padding-bottom:20px;scrollbar-width:none}#home::-webkit-scrollbar{display:none}\n.art{position:absolute;left:0;right:0;top:0;overflow:hidden;background:#000}.art img{width:100%;height:100%;object-fit:cover;object-position:50% 22%;display:block}.art::after{content:\"\";position:absolute;inset:0;background:linear-gradient(to bottom,#0006,#0000 22%,#0000 38%,#000c 78%,#000)}\n#hero{position:relative;min-height:360px;display:flex;flex-direction:column;justify-content:flex-end;padding:0 24px;gap:14px}#hero.az{min-height:148px}#hero .art{height:100%}\n#hero h1,#pt{font-size:34px;line-height:1.14;font-weight:800;letter-spacing:-.5px;text-wrap:balance;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;padding-top:6px}\n#hero>*:not(.art){position:relative}#hs{color:#dcdce0;margin-top:3px}#hb{display:flex;gap:10px}#hb button{flex:1;min-height:50px;border-radius:8px;font-size:17px;font-weight:700;background:var(--s3)}#hb .ac{background:#fff}\n#pw{position:absolute!important;right:12px;top:calc(10px + env(safe-area-inset-top));z-index:2}\n#ub{margin:20px 24px 0;width:calc(100% - 48px);min-height:54px;border-radius:8px;background:var(--s2);color:var(--mu);justify-content:flex-start;padding:0 16px;font-size:17px;gap:12px}#ub svg{color:#fff;width:23px}\n.hd{display:flex;align-items:center;justify-content:space-between}.sec{padding:0 24px;margin-top:22px;min-height:44px}.sec h2{font-size:20px;font-weight:700}.sm{font-size:15px;font-weight:600;color:var(--mu);padding:0 0 0 14px}\n.rw{display:flex;gap:10px;overflow-x:auto;padding:4px 24px 0;scrollbar-width:none;scroll-snap-type:x proximity;scroll-padding:24px}.rw::-webkit-scrollbar{display:none}\n.rw button{flex:none;width:150px;height:88px;border-radius:8px;position:relative;scroll-snap-align:start;font-weight:700;line-height:1.22;overflow:hidden;padding:0 12px}\n#favs button{font-size:19px}#favs span,#rec span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;position:relative}\n#favs.ed button::after{content:\"Sil\";position:absolute;inset:0;background:#000b;display:grid;place-items:center;font-size:17px;color:#fff}\n#rec button{background:var(--s3);font-size:15px;align-items:flex-end;justify-content:flex-start;text-align:left;padding:0 12px 10px;height:100px;width:168px}#rec img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 25%}#rec .g::before{content:\"\";position:absolute;inset:0;background:linear-gradient(to bottom,#0000 20%,#000d);z-index:1}#rec span{z-index:2}\n/* TV ekran\u0131 */\n#tv{display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}\n#top{display:flex;align-items:center;padding:8px 12px}#hx{flex:1;min-width:0;flex-direction:column;gap:0;min-height:50px}#ut{font-size:18px;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#info{font-size:13px;color:var(--mu);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ti:not(:empty)+#bl:not(:empty)::before{content:\", \"}\n#scr{width:100%;aspect-ratio:16/9;background:#0a0a0b;overflow:hidden;touch-action:none;position:relative;flex:none;user-select:none;-webkit-user-select:none}\n#scr iframe{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none;border:0;background:#fff}\n#scr img{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none;opacity:0}#scr.has img{opacity:1}#scr.has #hint{display:none}\n#hint{position:absolute;inset:0;display:grid;place-items:center;color:var(--mu)}\n#scr.pick::after{content:\"\";position:absolute;inset:0;box-shadow:inset 0 0 0 3px var(--ac);pointer-events:none}\n#dot{position:absolute;width:42px;height:42px;margin:-21px;border-radius:50%;border:3px solid var(--ac);opacity:0;pointer-events:none}\n#sn{position:absolute;right:10px;bottom:10px;background:#fff;color:#000;font-size:15px;font-weight:700;border-radius:8px;padding:0 14px}\n#tls{display:flex;padding:4px 12px;gap:4px}#tls button{flex:1 1 auto;white-space:nowrap;font-size:15px;font-weight:600;color:var(--mu);gap:8px;border-radius:8px}#tls svg{width:21px;height:21px}#tls [aria-pressed=true]{color:#fff;background:var(--s3)}\n#touch,#keys{flex:1;min-height:96px;margin:0 12px 10px}\n#touch{display:flex;background:var(--s1);border-radius:20px;overflow:hidden}\n#pad,#bar{touch-action:none;user-select:none;-webkit-user-select:none;display:flex;align-items:center;justify-content:center;text-align:center;color:var(--mu)}#pad{flex:1;line-height:1.5;padding-left:44px}#bar{width:60px}#pad.d{background:#1b1b1f}\n#keys{display:flex;flex-direction:column;gap:10px;padding-top:4px}#type{display:flex;gap:8px;margin:0}#keys>div{display:flex;gap:8px}#keys>div button{flex:1;min-height:54px;border-radius:8px;background:var(--s2);font-weight:600}\n#mini{margin:0 12px;height:70px;border-radius:14px;background:var(--s2);display:flex;align-items:center;position:relative;overflow:hidden;flex:none}#mini>[data-t]{flex:1;min-width:0;justify-content:flex-start;height:70px;gap:12px;padding-left:9px;text-align:left}#mini i{width:52px;height:52px;border-radius:8px;flex:none;overflow:hidden;background:var(--s3)}#mini i img{width:100%;height:100%;object-fit:cover}#mini b,#mini small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mini span{min-width:0}#mini small{font-size:14px;color:var(--mu)}#mb{position:absolute;left:0;bottom:0;height:3px;background:var(--ac)}\n/* Alt s\u0131ra */\n#nav{display:grid;grid-template-columns:repeat(3,1fr);flex:none;padding:4px 0 calc(6px + env(safe-area-inset-bottom))}#nav button{flex-direction:column;gap:4px;min-height:58px;font-size:13px;font-weight:600;color:var(--mu)}#nav [aria-selected=true]{color:#fff}#nav [aria-selected=true] .f{fill:currentColor}\n/* Oynat\u0131c\u0131 */\n#play{position:absolute;inset:0;background:#000;z-index:3;display:flex;flex-direction:column;overflow-y:auto;scrollbar-width:none;padding-bottom:calc(14px + env(safe-area-inset-bottom))}#play::-webkit-scrollbar{display:none}\n#pa{flex:1 0 210px;position:relative;display:flex;flex-direction:column;justify-content:space-between;touch-action:manipulation}#pa .art{height:calc(100% + 24px)}\n#pa>div:not(.art){position:relative;display:flex;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top)) 12px 0}#pa>section{position:relative;padding:0 24px}#ps2{font-size:17px;color:#c6c6cc;margin-top:3px}\n#wr{margin:8px 24px 0;font-size:14px;color:#ffb3bd;position:relative}\n#sk{padding:12px 24px 0;position:relative}#sk div{display:flex;justify-content:space-between;font-size:14px;color:var(--mu);font-variant-numeric:tabular-nums}#sk.dr #tc{color:#fff;font-weight:700}\n#rg{-webkit-appearance:none;appearance:none;width:100%;min-height:34px;padding:0;background:none;box-shadow:none!important;border-radius:0;touch-action:none;display:block}\n#rg::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:linear-gradient(to right,var(--ac) var(--p,0%),#47474e var(--p,0%))}#rg::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;margin-top:-7px;border-radius:50%;background:var(--ac)}\n#rg::-moz-range-track{height:4px;border-radius:2px;background:#47474e}#rg::-moz-range-progress{height:4px;border-radius:2px;background:var(--ac)}#rg::-moz-range-thumb{width:18px;height:18px;border:0;border-radius:50%;background:var(--ac)}\n.tr{display:flex;align-items:center;justify-content:space-between;padding:10px 36px}.tr button{width:76px;height:76px}.tr svg{width:52px;height:52px}.tr text{font:700 14px 'Hanken Grotesk',system-ui,sans-serif;fill:currentColor;stroke:none}.tr .big{width:92px;height:92px;border-radius:50%;background:#fff;color:#000}.tr .big svg{width:42px;height:42px;fill:currentColor;stroke:none}\n.vol{margin:8px 24px 0;height:56px;border-radius:28px;background:var(--s2);display:flex;flex:none}.vol button{flex:1;height:56px}.vol [data-v=mute]{color:var(--mu)}\n.bt{display:flex;justify-content:space-between;padding:10px 24px 0;font-weight:600}.bt button{min-height:54px;text-align:left}.bt small{display:block;font-size:13px;font-weight:500;color:var(--mu)}#nx svg{fill:currentColor;stroke:none;width:24px}\n/* A\xE7\u0131l\u0131r sayfalar */\ndialog{border:0;padding:0;color:#fff;background:#0c0c0e;width:100%;max-width:100%;margin:auto 0 0;border-radius:20px 20px 0 0;max-height:90dvh;overflow:auto;overscroll-behavior:contain}dialog::backdrop{background:#000c}\n.in{padding:18px 24px calc(24px + env(safe-area-inset-bottom))}.in h1{font-size:24px;font-weight:800}.in h2{font-size:18px;font-weight:700;margin:28px 0 8px}#he b{display:block;color:#fff}.nt,#qt{font-size:14px;color:var(--mu);margin-top:8px}\n#addr,#bf{display:flex;gap:8px;margin:14px 0 0}#sheet{height:90dvh}\n.li{display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--s2)}.li button:first-child{flex:1;min-width:0;justify-content:flex-start;min-height:54px;text-align:left}.li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sw,.op{width:100%;justify-content:space-between;min-height:58px;border-bottom:1px solid var(--s2);text-align:left}.sw small,.op small,.zo small{display:block;color:var(--mu);font-size:14px;font-weight:400}\n.sw i{flex:none;width:50px;height:30px;border-radius:15px;background:var(--s3);position:relative;transition:background .15s}.sw i::after{content:\"\";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .15s}.sw[aria-checked=true] i{background:var(--ac)}.sw[aria-checked=true] i::after{transform:translateX(20px)}.sw .sm{color:#fff;flex:none}\n.op[aria-checked=true] span{font-weight:700}.op[aria-checked=true]::after{content:\"\";width:8px;height:15px;margin-right:6px;border:solid var(--ac);border-width:0 3px 3px 0;transform:rotate(45deg) translate(-3px,-2px)}\n.zo{display:flex;align-items:center;justify-content:space-between;min-height:62px;gap:12px}.zo div{display:flex;align-items:center;background:var(--s2);border-radius:8px;flex:none}.zo b{min-width:58px;text-align:center}.zo button{font-size:22px;width:48px}\n.seg{display:flex;background:var(--s2);border-radius:8px;padding:4px}.seg button{flex:1;border-radius:6px;color:var(--mu);font-size:15px;line-height:1.2}.seg button[aria-pressed=true]{background:#fff;color:#000;font-weight:700}\n.two,#ask .in>div{display:flex;gap:10px;margin-top:20px}.two button,#ask button{flex:1;min-height:52px;border-radius:8px;background:var(--s3);font-weight:700}.two .ac,#ask .ac{background:#fff}\n#toast{position:fixed;left:16px;right:16px;top:calc(12px + env(safe-area-inset-top));background:#fff;color:#000;padding:14px 16px;border-radius:10px;font-weight:600;display:none;z-index:9;text-align:center}\n#gate{position:fixed;inset:0;background:#000;padding:22vh 24px 0;display:none;z-index:5}#gate h1{font-size:34px;font-weight:800;letter-spacing:-.5px}#gate p{color:var(--mu);margin:8px 0 22px}#gate form{display:flex;gap:8px}\nbody.nocast #scr,body.nocast #pk,body.nocast #bg{display:none}\n@media (max-height:700px) and (orientation:portrait){#pa{flex-basis:170px}.tr{padding:4px 36px}.tr .big{width:80px;height:80px}#hero{min-height:290px}#hero h1,#pt{font-size:29px}}\n@media (orientation:landscape) and (max-height:540px){body:not(.nocast) #tv :is(#top,#tls,#touch,#keys,#mini),body.tvv:not(.nocast) #nav{display:none!important}body:not(.nocast) #scr{flex:1;aspect-ratio:auto}#pa{flex-basis:120px}dialog{max-width:620px;margin:auto auto 0}}\n@media (prefers-reduced-motion:reduce){*{transition:none!important}}\n</style></head><body>\n<main class=\"vw\" id=\"home\">\n<section id=\"hero\"><div class=\"art\" id=\"ha\"></div><button class=\"ik\" id=\"pw\" aria-label=\"TV'yi kapat\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 3.500v8M7 6.500a8 8 0 1 0 10 0\"/></svg></button><div><h1 id=\"ht\">Ne izleyelim?</h1><p id=\"hs\"></p></div><div id=\"hb\"><button class=\"ac\" id=\"h1b\" data-t=\"play\">Kumanday\u0131 a\xE7</button><button id=\"h2b\" data-m=\"toggle\">Duraklat</button></div></section>\n<button id=\"ub\" data-o><svg viewBox=\"0 0 24 24\"><circle cx=\"11\" cy=\"11\" r=\"6.500\"/><path d=\"M16 16l4.500 4.500\"/></svg>Site veya arama yaz\u0131n</button>\n<div class=\"hd sec\"><h2>Favorilerim</h2><span style=\"display:flex\"><button class=\"sm\" data-c=\"fav\" id=\"fa\">A\xE7\u0131k sayfay\u0131 ekle</button><button class=\"sm\" id=\"ed\">D\xFCzenle</button></span></div><div id=\"favs\" class=\"rw\"></div>\n<div class=\"hd sec\" id=\"rh\"><h2>Son a\xE7\u0131lanlar</h2><button class=\"sm\" data-c=\"clear\">Temizle</button></div><div id=\"rec\" class=\"rw\"></div>\n</main>\n<main class=\"vw\" id=\"tv\" hidden>\n<div id=\"top\"><button class=\"ik\" data-c=\"back\" aria-label=\"Geri\"><svg viewBox=\"0 0 24 24\"><path d=\"M15 5l-7 7 7 7\"/></svg></button><button id=\"hx\" data-o aria-label=\"Adres yaz\u0131n\"><span id=\"ut\"></span><span id=\"info\"><span id=\"ti\"></span><span id=\"bl\"></span></span></button><button class=\"ik\" data-c=\"reload\" aria-label=\"Sayfay\u0131 yenile\"><svg viewBox=\"0 0 24 24\"><path d=\"M20 12a8 8 0 1 1-2.500-5.800M20 3v5h-5\"/></svg></button></div>\n<div id=\"scr\"><img id=\"im\" alt=\"TV ekran\u0131\"><iframe id=\"dm\" sandbox=\"allow-same-origin\" referrerpolicy=\"no-referrer\" tabindex=\"-1\" title=\"TV'deki sayfa\" hidden></iframe><div id=\"hint\">TV ekran\u0131 bekleniyor</div><div id=\"dot\"></div><button id=\"sn\" hidden>G\xF6r\xFCnt\xFCy\xFC yenile</button></div>\n<div id=\"tls\"><button id=\"pk\" aria-pressed=\"false\"><svg viewBox=\"0 0 24 24\"><path d=\"M4 4l16 16M9.500 5.600A10 10 0 0 1 12 5.300c5.500 0 9 6.700 9 6.700a16 16 0 0 1-2.800 3.600M6.200 7.700A16 16 0 0 0 3 12s3.500 6.700 9 6.700a9.500 9.500 0 0 0 4.200-1\"/></svg>Reklam gizle</button><button id=\"kb\" aria-pressed=\"false\"><svg viewBox=\"0 0 24 24\"><rect x=\"2.500\" y=\"6\" width=\"19\" height=\"12\" rx=\"2\"/><path d=\"M6.500 10h.01M10 10h.01M13.500 10h.01M17 10h.01M8 14h8\"/></svg>Klavye</button><button id=\"bg\"><svg viewBox=\"0 0 24 24\"><path d=\"M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5\"/></svg>B\xFCy\xFCt</button></div>\n<div id=\"touch\"><div id=\"pad\">\u0130mleci oynatmak i\xE7in kayd\u0131r\u0131n<br>T\u0131klamak i\xE7in dokunun</div><div id=\"bar\" aria-label=\"Sayfay\u0131 kayd\u0131r\"><svg viewBox=\"0 0 24 24\"><path d=\"M8 7l4-4 4 4M8 17l4 4 4-4M12 3v18\"/></svg></div></div>\n<div id=\"keys\" hidden><form id=\"type\"><input id=\"t\" placeholder=\"TV'deki kutuya yaz\u0131n\" enterkeyhint=\"send\" autocomplete=\"off\"><button class=\"ac\">Yaz</button></form><div><button data-k=\"Backspace\">Sil</button><button data-k=\"Tab\">Sonraki kutu</button><button data-k=\"Enter\">Enter</button></div></div>\n<div id=\"mini\" hidden><button data-t=\"play\" aria-label=\"Oynat\u0131c\u0131y\u0131 a\xE7\"><i id=\"ma\"></i><span><b id=\"mt\"></b><small id=\"ms\"></small></span></button><button data-m=\"toggle\" style=\"width:66px;height:70px\" aria-label=\"Oynat veya duraklat\"><svg viewBox=\"0 0 24 24\" class=\"pi\" style=\"fill:currentColor;stroke:none;width:30px;height:30px\"></svg></button><div id=\"mb\"></div></div>\n</main>\n<nav id=\"nav\"><button data-t=\"home\"><svg viewBox=\"0 0 24 24\"><path class=\"f\" d=\"M4 11l8-7 8 7v9h-5v-6H9v6H4z\"/></svg>Ana sayfa</button><button data-t=\"touch\"><svg viewBox=\"0 0 24 24\"><rect class=\"f\" x=\"3\" y=\"5\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M8 20.500h8\"/></svg>TV ekran\u0131</button><button id=\"more\"><svg viewBox=\"0 0 24 24\"><path d=\"M4 7h16M4 12h16M4 17h16\"/></svg>Di\u011Fer</button></nav>\n<div id=\"play\" hidden>\n<div id=\"pa\"><div class=\"art\" id=\"pi2\"></div><div><button class=\"ik\" id=\"dn\" aria-label=\"Oynat\u0131c\u0131y\u0131 kapat\"><svg viewBox=\"0 0 24 24\"><path d=\"M5 9l7 7 7-7\"/></svg></button><button class=\"ik\" data-m=\"full\" aria-label=\"TV'de tam ekran\"><svg viewBox=\"0 0 24 24\"><path d=\"M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5\"/></svg></button></div><section><h1 id=\"pt\"></h1><p id=\"ps2\"></p></section></div>\n<p id=\"wr\" hidden></p>\n<div id=\"sk\" hidden><input type=\"range\" id=\"rg\" min=\"0\" max=\"100\" step=\"1\" value=\"0\" aria-label=\"Filmde ilerle\"><div><span id=\"tc\">0:00</span><span id=\"td\">0:00</span></div></div>\n<div class=\"tr\"><button data-m=\"-10\" aria-label=\"10 saniye geri\"><svg viewBox=\"0 0 48 48\" style=\"stroke-width:2.800\"><path d=\"M24 9a16 16 0 1 1-14.500 9.200M25 3l-7 6 7 6\"/><text x=\"24\" y=\"30.500\" text-anchor=\"middle\">10</text></svg></button><button class=\"big\" data-m=\"toggle\" aria-label=\"Oynat veya duraklat\"><svg viewBox=\"0 0 24 24\" class=\"pi\"></svg></button><button data-m=\"10\" aria-label=\"10 saniye ileri\"><svg viewBox=\"0 0 48 48\" style=\"stroke-width:2.800\"><path d=\"M24 9a16 16 0 1 0 14.500 9.200M23 3l7 6-7 6\"/><text x=\"24\" y=\"30.500\" text-anchor=\"middle\">10</text></svg></button></div>\n<div class=\"vol\" role=\"group\" aria-label=\"TV sesi\"><button data-v=\"down\" aria-label=\"Sesi k\u0131s\"><svg viewBox=\"0 0 24 24\"><path d=\"M5 12h14\"/></svg></button><button data-v=\"mute\" aria-label=\"Sesi kapat veya a\xE7\"><svg viewBox=\"0 0 24 24\"><path d=\"M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12\"/></svg></button><button data-v=\"up\" aria-label=\"Sesi a\xE7\"><svg viewBox=\"0 0 24 24\"><path d=\"M5 12h14M12 5v14\"/></svg></button></div>\n<div class=\"bt\"><button id=\"ge\"><svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2.500\"/><path d=\"M7 14.500h5M15 14.500h2M7 10.500h2M12 10.500h5\"/></svg><span>Altyaz\u0131 ve kalite<small id=\"gl\"></small></span></button><button id=\"nx\" data-c=\"next\" hidden>Sonraki b\xF6l\xFCm<svg viewBox=\"0 0 24 24\"><path d=\"M5 5.500v13a.7.7 0 0 0 1.100.6l9-6.500a.7.7 0 0 0 0-1.200l-9-6.500A.7.7 0 0 0 5 5.500ZM17 5h2.500v14H17z\"/></svg></button></div>\n</div>\n\n<dialog id=\"sheet\"><div class=\"in\"><div class=\"hd\"><h1>Nereye gidelim?</h1><button class=\"sm\" data-x>Kapat</button></div>\n<form id=\"addr\"><input id=\"u\" placeholder=\"Site veya arama yaz\u0131n\" enterkeyhint=\"go\" autocapitalize=\"off\" autocorrect=\"off\" autocomplete=\"off\" spellcheck=\"false\"><button class=\"ac\">Git</button></form><p class=\"nt\">Kopyalad\u0131\u011F\u0131n\u0131z ba\u011Flant\u0131y\u0131 yap\u0131\u015Ft\u0131r\u0131nca hemen TV'de a\xE7\u0131l\u0131r.</p><div id=\"rl\" style=\"margin-top:14px\"></div></div></dialog>\n\n<dialog id=\"d\"><div class=\"in\"><div class=\"hd\"><h1>Di\u011Fer</h1><button class=\"sm\" data-x>Kapat</button></div>\n<h2>TV'de</h2><button class=\"sw\" data-c=\"home\"><span>TV'de ana sayfay\u0131 a\xE7</span></button><button class=\"sw\" data-c=\"fwd\"><span>Bir sonraki sayfaya git</span></button><button class=\"sw\" data-t=\"play\"><span>Oynat\u0131c\u0131y\u0131 a\xE7</span></button><button class=\"sw\" data-ps><span>Uyku zamanlay\u0131c\u0131s\u0131<small id=\"us2\"></small></span></button><button class=\"sw\" data-off><span>TV'yi kapat</span></button>\n<h2>Reklam engelleme</h2>\n<button class=\"sw\" role=\"switch\" data-c=\"ad\" id=\"s1\"><span>Reklam engelleyici<small>Kapal\u0131yken reklam videolar\u0131 TV'yi kast\u0131r\u0131r</small></span><i></i></button>\n<button class=\"sw\" role=\"switch\" data-c=\"site\" id=\"s2\"><span>Bu sitede a\xE7\u0131k<small id=\"sd\"></small></span><i></i></button>\n<button class=\"sw\" data-c=\"unhide\" id=\"uh\"><span>Elle gizlenenleri geri getir</span><b id=\"s4\"></b></button>\n<form id=\"bf\"><input id=\"b\" placeholder=\"Engellenecek alan ad\u0131\" autocapitalize=\"off\" autocomplete=\"off\"><button class=\"ac\">Ekle</button></form><div id=\"blk\"></div>\n<h2>G\xF6r\xFCn\xFCm</h2><div class=\"zo\"><span>TV'de sayfa boyutu</span><div><button id=\"zm\" aria-label=\"K\xFC\xE7\xFClt\">\u2212</button><b id=\"zv\"></b><button id=\"zp\" aria-label=\"B\xFCy\xFCt\">+</button></div></div>\n<button class=\"sw\" role=\"switch\" id=\"cs\"><span>TV ekran\u0131n\u0131 telefonda g\xF6ster<small>TV yava\u015Flarsa kapat\u0131n</small></span><i></i></button>\n<h2>Sorun giderme</h2><p class=\"nt\" id=\"bad\" style=\"color:#ffb3bd;margin:0 0 6px;overflow-wrap:anywhere\" hidden></p><button class=\"sw\" role=\"switch\" data-c=\"easy\" id=\"ez\"><span>Uyumlu video modu<small>Bu sitede video a\xE7\u0131lm\u0131yorsa. Film \xF6ncesi reklamlar atlanmaz</small></span><i></i></button><button class=\"sw\" data-c=\"why\"><span>Video neden a\xE7\u0131lm\u0131yor, neden kas\u0131yor?<small>Sorun s\xFCrerken dokunun, 5 saniye bekleyin, \xE7\u0131kan yaz\u0131n\u0131n ekran g\xF6r\xFCnt\xFCs\xFCn\xFC al\u0131n</small></span></button><pre id=\"wy\" style=\"white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;color:var(--mu);margin:0 0 10px;user-select:text;-webkit-user-select:text\" hidden></pre><button class=\"sw\" data-c=\"rcpair\"><span>Ses ve kapatma<small id=\"rs\"></small></span><b class=\"sm\" id=\"rb\"></b></button><button class=\"sw\" role=\"switch\" data-c=\"alt\" id=\"s3\"><span>Di\u011Fer t\u0131klama y\xF6ntemi<small>Dokunmak i\u015Fe yaram\u0131yorsa a\xE7\u0131n</small></span><i></i></button><button class=\"sw\" data-c=\"update\"><span>G\xFCncelleme<small id=\"us\"></small></span><b class=\"sm\" id=\"ub2\"></b></button><p id=\"dg\" style=\"font-size:13px;color:var(--mu);margin:14px 0 0\"></p></div></dialog>\n\n<dialog id=\"ps\"><div class=\"in\"><div class=\"hd\"><h1>Altyaz\u0131 ve kalite</h1><button class=\"sm\" data-x>Kapat</button></div>\n<p id=\"he\" class=\"nt\" hidden></p><h2>Kalite</h2><div id=\"ql\" role=\"radiogroup\" aria-label=\"Kalite\"></div><p id=\"qt\"></p>\n<h2>Altyaz\u0131</h2><div id=\"sbl\" role=\"radiogroup\" aria-label=\"Altyaz\u0131\"></div>\n<div class=\"zo\"><span>Boyut</span><div><button data-z=\"-10\" aria-label=\"Altyaz\u0131y\u0131 k\xFC\xE7\xFClt\">\u2212</button><b id=\"sz\"></b><button data-z=\"10\" aria-label=\"Altyaz\u0131y\u0131 b\xFCy\xFCt\">+</button></div></div>\n<div class=\"zo\"><span>Gecikme<small id=\"sdt\"></small></span><div><button data-g=\"-0.5\" aria-label=\"Altyaz\u0131y\u0131 \xF6ne al\">\u2212</button><b id=\"sg\"></b><button data-g=\"0.5\" aria-label=\"Altyaz\u0131y\u0131 geciktir\">+</button></div></div>\n<div class=\"seg\"><button data-b=\"auto\">Sitenin arka plan\u0131</button><button data-b=\"yok\">G\xF6lgeli</button><button data-b=\"koyu\">Koyu</button></div><p class=\"nt\" id=\"sn2\"></p>\n<h2>Uyku zamanlay\u0131c\u0131s\u0131</h2><div class=\"seg\" id=\"sl\"><button data-s=\"0\">Kapal\u0131</button><button data-s=\"30\">30 dk</button><button data-s=\"60\">60 dk</button><button data-s=\"90\">90 dk</button><button data-s=\"end\">Bitince</button></div><p class=\"nt\" id=\"st\"></p><button class=\"sw\" role=\"switch\" data-c=\"sleepoff\" id=\"so\"><span>S\xFCre dolunca TV'yi de kapat<small>A\xE7\u0131nca TV bir kez izin sorar</small></span><i></i></button>\n<h2>Oynatma h\u0131z\u0131</h2><div class=\"seg\"><button data-r=\"0.75\">0,75\xD7</button><button data-r=\"1\">1\xD7</button><button data-r=\"1.25\">1,25\xD7</button><button data-r=\"1.5\">1,5\xD7</button><button data-r=\"2\">2\xD7</button></div></div></dialog>\n\n<dialog id=\"off\"><div class=\"in\"><h1>TV kapat\u0131ls\u0131n m\u0131?</h1><div class=\"two\"><button data-x>Vazge\xE7</button><button class=\"ac\" id=\"ok\">Kapat</button></div></div></dialog>\n\n<dialog id=\"ask\"><div class=\"in\"><h1 id=\"as\"></h1><p id=\"aq\"></p><div><button id=\"no\">Hay\u0131r</button><button id=\"yes\" class=\"ac\">Evet</button></div></div></dialog>\n<div id=\"gate\"><h1>Kodu girin</h1><p>Kod \u015Fimdi TV ekran\u0131n\u0131n k\xF6\u015Fesinde g\xF6r\xFCn\xFCyor. Film a\xE7\u0131ksa kapatman\u0131z gerekmez.</p><form id=\"gf\"><input id=\"g\" autocapitalize=\"off\" autocomplete=\"off\" autocorrect=\"off\"><button class=\"ac\">Ba\u011Flan</button></form></div>\n<div id=\"toast\" role=\"status\"></div>\n<script>\nconst $ = i => document.getElementById(i), all = q => document.querySelectorAll(q);\nconst get = k => { try { return localStorage[k] || ''; } catch (e) { return ''; } }, put = (k, v) => { try { localStorage[k] = v; } catch (e) {} };\nlet auto = '', ver = '', frames = 0, code = location.hash.slice(1) || get('code'), s = null, w = null, tt, denied = false, tapped = 0, picking = false, show = get('cast') !== '0', edit = false;\nput('code', code); const keep = () => { try { history.replaceState(null, '', code ? '/#' + code : '/'); } catch (e) {} }; keep();\nconst send = o => { if (w && w.readyState === 1) w.send(JSON.stringify(o)); };\nfunction toast(t) { $('toast').textContent = t; $('toast').style.display = 'block'; clearTimeout(tt); tt = setTimeout(() => $('toast').style.display = 'none', 3200); }\nfunction gate(on) { if (($('gate').style.display === 'block') === on) return; $('gate').style.display = on ? 'block' : 'none'; if (on) $('g').focus(); }\nconst cast = () => send({ c: 'cast', on: show && !document.hidden });\nfunction open() {\n  if (!code) { gate(true); if (!w || w.readyState > 1) { const h = w = new WebSocket('ws://' + location.host + '/ws'); h.onopen = () => h.send('{\"hello\":1}'); } return; }\n  if (w && !w.onmessage) { const h = w; w = null; h.close(); }\n  if (w && w.readyState < 2) return;\n  const c = w = new WebSocket('ws://' + location.host + '/ws'); let first = true;\n  c.onopen = () => c.send(JSON.stringify({ code }));\n  c.onmessage = e => {\n    if (e.data.startsWith('{\"img\"')) { dw = 0; $('dm').hidden = true; $('im').hidden = false; $('im').src = 'data:image/jpeg;base64,' + e.data.slice(8, -2); $('scr').classList.add('has'); frames++; return send({ c: 'got' }); }\n    const m = JSON.parse(e.data);\n    if (m.dom) { try { page(m.dom); } catch (x) { console.log(x); } frames++; return send({ c: 'got' }); }\n    if (m.denied) { denied = true; code = ''; put('code', ''); toast('Kod yanl\u0131\u015F veya de\u011Fi\u015Fmi\u015F'); w = null; c.onclose = null; open(); }\n    if ('ask' in m) { if (m.ask) { $('as').textContent = m.site + ' soruyor'; $('aq').textContent = m.ask; if (!$('ask').open) $('ask').showModal(); } else if ($('ask').open) $('ask').close(); }\n    if (m.nocast) { setShow(false, true); toast('Bu TV ekran g\xF6r\xFCnt\xFCs\xFC vermiyor, dokunmatik alan\u0131 kullan\u0131n'); }\n    if (m.toast) toast(m.toast);\n    if (m.state) {\n      const p = s || {}; s = m.state; if (ver && ver !== s.ver) { try { sessionStorage.yeni = s.ver; } catch (e) {} return location.reload(); } ver = s.ver; gate(false); draw();\n      if (first) { keep(); first = false; if (!p.ver) tab(s.playing ? 'play' : s.home || !s.on ? 'home' : 'touch'); cast(); }\n      else if (s.playing && !p.playing && auto !== s.url) tab('play');\n      if (s.playing) auto = s.url;\n      if (s.typing && !p.typing && $('play').hidden) { tab('keys'); if (Date.now() - tapped < 2500) $('t').focus(); }\n      if (!s.typing && p.typing && !$('t').value && document.activeElement !== $('t') && now === 'keys') tab('touch');\n    }\n  };\n  c.onclose = () => { if (w !== c) return; $('ti').textContent = $('hs').textContent = 'TV ba\u011Flant\u0131s\u0131 yok, yeniden deneniyor'; $('bl').textContent = ''; $('scr').classList.remove('has'); if (!denied) setTimeout(open, 1500); };\n}\ndocument.addEventListener('visibilitychange', () => { if (!document.hidden && !denied) open(); cast(); });\n// G\xF6r\xFCn\xFCmler: home, touch (TV ekran\u0131), keys (TV ekran\u0131 + klavye), play (oynat\u0131c\u0131, \xFCstte a\xE7\u0131l\u0131r)\nlet now = 'home';\nfunction tab(n) {\n  if (n !== 'play') now = n;\n  $('play').hidden = n !== 'play';\n  const tv = now !== 'home'; $('home').hidden = tv; $('tv').hidden = !tv; document.body.classList.toggle('tvv', tv);\n  $('touch').hidden = now === 'keys'; $('keys').hidden = now !== 'keys'; $('kb').setAttribute('aria-pressed', now === 'keys');\n  all('#nav [data-t]').forEach(b => b.setAttribute('aria-selected', b.dataset.t === (tv ? 'touch' : 'home')));\n  if ($('d').open) $('d').close();\n  if (tv) { fit(); if (dw) place(); }\n}\nall('[data-t]').forEach(b => b.onclick = () => tab(b.dataset.t));\n$('kb').onclick = () => { tab(now === 'keys' ? 'touch' : 'keys'); if (now === 'keys') $('t').focus(); };\n$('dn').onclick = () => tab(now);\nfunction setShow(v, soft) { show = v; if (!soft) put('cast', v ? '1' : '0'); document.body.classList.toggle('nocast', !v); $('cs').setAttribute('aria-checked', v); if (!v) setPick(false); else fit(); cast(); }\nfunction setPick(v) { picking = v; $('pk').setAttribute('aria-pressed', v); $('scr').classList.toggle('pick', v); }\n$('pk').onclick = () => { setPick(!picking); if (picking) toast('Gizlemek istedi\u011Finiz reklama dokunun'); };\n$('cs').onclick = () => setShow(!show);\nconst host = u => { try { return new URL(u).hostname.replace(/^www\\./, ''); } catch (e) { return ''; } };\nconst hue = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);\nconst el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t !== undefined) e.textContent = t; return e; };\nconst go = u => { send({ c: 'go', u }); $('sheet').close(); tab('touch'); };\nfunction row(t, act, x, xt, lab) { const r = el('div', 'li'), a = el('button'), b = el('button', '', xt); a.append(el('span', '', t)); a.onclick = act; b.onclick = x; b.setAttribute('aria-label', lab); r.append(a); if (x) r.append(b); return r; }\n// Sayfa ba\u015Fl\u0131\u011F\u0131ndan yal\u0131n ad ve b\xF6l\xFCm bilgisi: \"\xD6rnek Dizi 1. Sezon 2. B\xF6l\xFCm izle | Site\" -> ad + \"1. sezon 2. b\xF6l\xFCm\"\nfunction names(t, u) {\n  const h = host(u).split('.')[0].toLowerCase(), ep = /(?:(\\d+)\\s*\\.?\\s*sezon)?[\\s,:-]*(\\d+)\\s*\\.?\\s*b[\xF6o]l[\xFCu]m/i.exec(t || '');\n  let a = (t || '').split(/\\s+[|\u2013\u2014\u2022\xB7\xBB-]\\s+/).filter((x, i) => !i || !(h && x.toLowerCase().replace(/[^a-z\xE7\u011F\u0131\xF6\u015F\xFC0-9]/g, '').includes(h)))[0] || '';\n  if (ep) a = t.slice(0, ep.index);\n  a = a.replace(/\\b(full\\s*)?(hd\\s*)?(1080p|720p|4k)?\\s*(film(i|ini)?\\s*)?(t\xFCrk\xE7e\\s*)?(dublaj|altyaz\u0131l\u0131)?\\s*(tek\\s*par\xE7a\\s*)?izle\\b.*$/i, '').replace(/[\\s|\u2013\u2014:,-]+$/, '').trim();\n  return { a: a || t || host(u), b: ep ? (ep[1] ? ep[1] + '. sezon ' : '') + ep[2] + '. b\xF6l\xFCm' : '' };\n}\n// Afi\u015F: sayfan\u0131n kendi payla\u015Ft\u0131\u011F\u0131 g\xF6rsel. Yoksa ad\u0131ndan t\xFCreyen koyu bir zemin.\nfunction art(box, src, seed) {\n  if (box.dataset.k === (src || '') + seed) return; box.dataset.k = (src || '') + seed; box.replaceChildren();\n  const H = hue(seed || 'tv'); box.style.background = 'radial-gradient(120% 90% at 72% 12%,hsl(' + H + ' 48% 34%),hsl(' + (H + 40) % 360 + ' 40% 16%) 48%,#000 88%)';\n  if (!src) return;\n  const m = new Image(); m.referrerPolicy = 'no-referrer'; m.alt = ''; m.onload = () => { if (m.naturalWidth > 120) box.replaceChildren(m); }; m.src = src;\n}\nconst left = () => { const v = s.vid; if (!v || !v.d) return ''; const m = Math.max(1, Math.round((v.d - v.c) / 60)); return m >= 60 ? Math.floor(m / 60) + ' sa' + (m % 60 ? ' ' + m % 60 + ' dk' : '') + ' kald\u0131' : m + ' dk kald\u0131'; };\nfunction draw() {\n  const site = host(s.url), on = s.ad && !s.siteOff;\n  const film = !!(s.vid || s.playing) && !s.home, nm = names(s.title, s.url);\n  $('ut').textContent = !s.on ? 'TV kapal\u0131' : s.home || !site ? 'TV ana sayfas\u0131' : site;\n  $('ti').textContent = !s.on ? 'TV Taray\u0131c\u0131 a\xE7\u0131k de\u011Fil' : s.loading ? 'Y\xFCkleniyor' : '';\n  $('bl').textContent = s.home || !s.on ? '' : on ? (s.blocked ? s.blocked + ' reklam engellendi' : s.loading ? '' : 'Reklam engelleme a\xE7\u0131k') : 'Reklam engelleme kapal\u0131';\n  $('hero').className = film ? '' : 'az'; $('ha').hidden = !film; $('hb').hidden = s.home || !s.on;\n  $('ht').textContent = film ? nm.a : s.on ? 'Ne izleyelim?' : 'TV Taray\u0131c\u0131 kapal\u0131';\n  $('hs').textContent = film ? [nm.b, s.playing ? left() || \"TV'de oynuyor\" : 'Duraklat\u0131ld\u0131'].filter(Boolean).join(', ') : !s.on ? \"TV'de TizenBrew'dan TV Taray\u0131c\u0131'y\u0131 a\xE7\u0131n\" : s.home ? '' : \"TV'de a\xE7\u0131k: \" + (nm.a.length < 40 ? nm.a : site);\n  $('h1b').textContent = film ? 'Kumanday\u0131 a\xE7' : 'TV ekran\u0131n\u0131 a\xE7'; $('h1b').onclick = () => tab(film ? 'play' : 'touch');\n  $('h2b').hidden = !film; $('h2b').textContent = s.playing ? 'Duraklat' : 'Oynat';\n  if (film) art($('ha'), s.art, nm.a);\n  $('pt').textContent = film ? nm.a : 'Film a\xE7\u0131k de\u011Fil'; $('ps2').textContent = film ? nm.b || site : 'Bir film a\xE7\u0131nca buradan y\xF6netirsiniz'; art($('pi2'), film ? s.art : '', film ? nm.a : 'tv');\n  $('mini').hidden = !film; if (film) { $('mt').textContent = nm.a; $('ms').textContent = [nm.b, s.playing ? left() || 'Oynuyor' : 'Duraklat\u0131ld\u0131'].filter(Boolean).join(', '); art($('ma'), s.art, nm.a); $('mb').style.width = (s.vid && s.vid.d ? s.vid.c / s.vid.d * 100 : 0) + '%'; }\n  const bad = s.health && s.health.why !== 'ok'; $('wr').hidden = !bad; if (bad) $('wr').textContent = s.health.why === 'net' ? 'Tak\u0131lma internetten veya siteden geliyor' : 'TV bu kaliteye yeti\u015Femiyor, 720p deneyin';\n  $('wy').hidden = !s.diag; $('wy').textContent = s.diag || '';\n  $('bad').hidden = !s.bad; $('bad').textContent = s.bad ? 'Video a\xE7\u0131lamad\u0131: ' + s.bad : ''; $('ez').hidden = s.home || !site; $('ez').setAttribute('aria-checked', !!s.easy);\n  $('us2').textContent = !s.sleep ? 'Kapal\u0131' : s.sleep.m ? s.sleep.m + ' dakika kald\u0131' : 'Video bitince';\n  $('sn').hidden = !s.playing;\n  const h = s.health; $('he').hidden = !h;\n  if (h) $('he').replaceChildren(el('b', '', { net: 'Tak\u0131lma internetten veya siteden geliyor', tv: 'TV bu videoya yeti\u015Femiyor', ok: 'Video ak\u0131c\u0131 oynuyor' }[h.why]), h.h + 'p, ' + (h.live ? '' : h.a + ' sn haz\u0131r, ') + '%' + h.d + ' kare atland\u0131' + (h.s ? ', ' + h.s + ' bekleme' : '') + (h.why !== 'ok' && h.h > 720 && !h.can ? '. Bu sitede kaliteyi oynat\u0131c\u0131n\u0131n di\u015Flisinden d\xFC\u015F\xFCr\xFCn' : ''));\n  const lv = s.levels.length > 1 ? s.levels : [1080, 720, 480];\n  const pickd = s.q === 'auto' ? 0 : lv.find(h => h <= +s.q) || lv[lv.length - 1];\n  $('ql').replaceChildren(...[0, ...lv].map(h => { const b = el('button', 'op'), t = el('span', '', h ? h + 'p' : 'Otomatik'); if (!h) t.append(el('small', '', '1080p ile ba\u015Flar, donma s\xFCrerse 720p\\'ye ge\xE7er')); b.append(t); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', h === pickd); b.onclick = () => { send({ c: 'q', v: h ? String(h) : 'auto' }); $('ps').close(); }; return b; }));\n  $('qt').textContent = s.levels.length > 1 ? 'Bu videonun sundu\u011Fu kaliteler.' : 'Video ba\u015Flay\u0131nca sitenin sundu\u011Fu kaliteler burada g\xF6r\xFCn\xFCr. Baz\u0131 siteler buradan de\u011Fi\u015Ftirmeye izin vermez.';\n  $('gl').textContent = (s.q === 'auto' ? 'Otomatik' : pickd + 'p') + (s.sleep ? s.sleep.m ? ', uyku ' + s.sleep.m + ' dk' : ', bitince uyku' : '');\n  all('[data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === String(s.sleep ? s.sleep.v : 0)));\n  $('st').textContent = !s.sleep ? 'S\xFCre dolunca video durur.' : s.sleep.m ? s.sleep.m + ' dakika sonra ' + (s.sleepOff ? 'TV kapanacak.' : 'video duracak.') : s.sleepOff ? 'Bu video bitince TV kapan\u0131r.' : 'Bu video bitince durur, sonraki b\xF6l\xFCm ba\u015Flamaz.';\n  $('nx').hidden = !s.next;\n  vidIn();\n  const sb = s.vid ? s.vid.subs : [];\n  $('sbl').replaceChildren(...(sb.length ? ['Kapal\u0131', ...sb] : []).map((n, i) => { const b = el('button', 'op'); b.append(el('span', '', n)); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', i - 1 === s.vid.on); b.onclick = () => send({ c: 'sub', on: i - 1 }); return b; }));\n  $('sz').textContent = '%' + s.sub.size; $('sg').textContent = (s.sub.delay > 0 ? '+' : '') + String(s.sub.delay).replace('.', ',') + ' sn';\n  $('sdt').textContent = s.sub.delay > 0 ? 'Altyaz\u0131 daha ge\xE7 \xE7\u0131kar' : s.sub.delay < 0 ? 'Altyaz\u0131 daha erken \xE7\u0131kar' : 'Konu\u015Fmayla uyu\u015Fmuyorsa ayarlay\u0131n';\n  all('[data-b]').forEach(b => b.setAttribute('aria-pressed', b.dataset.b === s.sub.bg));\n  $('sn2').textContent = sb.length ? '' : 'Bu videoda a\xE7\u0131l\u0131p kapat\u0131labilen altyaz\u0131 bulunamad\u0131. G\xF6r\xFCnt\xFCye g\xF6m\xFCl\xFC altyaz\u0131 de\u011Fi\u015Ftirilemez.';\n  $('so').setAttribute('aria-checked', s.sleepOff);\n  $('rs').textContent = { ok: 'Haz\u0131r', bekle: 'TV ekran\u0131ndaki soruya \u0130zin ver deyin', izin: \"TV izin vermedi. TV'de Ayarlar > Genel > Harici Cihaz Y\xF6neticisi > Cihaz Ba\u011Flant\u0131 Y\xF6neticisi'nde Eri\u015Fim Bildirimi'ni \u0130lk Seferde yap\u0131n, Cihaz Listesi'nde TV Tarayici engelliyse izin verin, sonra yeniden deneyin. (\" + s.rcWhy + ')', yok: 'TV kabul etmedi (' + s.rcWhy + ')', '': '\u0130lk kullan\u0131mda TV izin sorar' }[s.rc];\n  $('rb').textContent = s.rc === 'ok' ? '' : s.rc === 'bekle' ? '\u2026' : s.rc ? 'Yeniden dene' : 'Haz\u0131rla';\n  $('us').textContent = s.upd ? s.upd + ' haz\u0131r, ana sayfaya d\xF6n\xFCnce kendili\u011Finden kurulur' : 'S\xFCr\xFCm ' + s.ver + ', kendili\u011Finden g\xFCncellenir'; $('ub2').textContent = s.upd ? '\u015Eimdi kur' : 'Denetle';\n  $('dg').textContent = 'S\xFCr\xFCm ' + s.ver + ' \xB7 ' + s.engine + ' \xB7 ekran: ' + (show ? s.way + ', ' + frames + ' kare, ' + (dw || $('im').naturalWidth || 0) + '\xD7' + (dh || $('im').naturalHeight || 0) : 'kapal\u0131') + (s.vinfo ? ' \xB7 ' + s.vinfo : '');\n  all('.pi').forEach(e => { e.innerHTML = s.playing ? '<rect x=\"6\" y=\"4.500\" width=\"4\" height=\"15\" rx=\"1\"/><rect x=\"14\" y=\"4.500\" width=\"4\" height=\"15\" rx=\"1\"/>' : '<path d=\"M8 4.800v14.400a.8.8 0 0 0 1.200.7l11-7.200a.8.8 0 0 0 0-1.400l-11-7.200a.8.8 0 0 0-1.200.7Z\"/>'; });\n  $('s1').setAttribute('aria-checked', s.ad); $('s2').setAttribute('aria-checked', on); $('s2').hidden = s.home || !s.ad; $('sd').textContent = site; $('s3').setAttribute('aria-checked', s.alt);\n  $('s4').textContent = s.hidden || 0; $('uh').hidden = !s.hidden; $('zv').textContent = '%' + Math.round(s.zoom * 100); $('fa').hidden = s.home || !site;\n  $('favs').className = 'rw' + (edit ? ' ed' : ''); $('ed').textContent = edit ? 'Bitti' : 'D\xFCzenle'; $('ed').hidden = !s.favs.length;\n  const key = JSON.stringify([s.favs, edit]), key2 = JSON.stringify(s.recent);\n  if ($('favs').dataset.k !== key) { $('favs').dataset.k = key; $('favs').replaceChildren(...s.favs.map(f => { const b = el('button'); b.style.background = 'hsl(' + hue(host(f.u)) + ' 52% 32%)'; b.append(el('span', '', names(f.t, f.u).a)); b.onclick = () => edit ? send({ c: 'unfav', u: f.u }) : go(f.u); if (edit) b.setAttribute('aria-label', f.t + ' favorisini sil'); return b; })); }\n  $('rh').hidden = !s.recent.length;\n  if ($('rec').dataset.k !== key2) {\n    $('rec').dataset.k = key2;\n    $('rec').replaceChildren(...s.recent.map(f => { const n = names(f.t, f.u), b = el('button'); if (f.i) { const m = new Image(); m.referrerPolicy = 'no-referrer'; m.alt = ''; m.onerror = () => { m.remove(); b.className = ''; }; m.src = f.i; b.className = 'g'; b.append(m); } b.append(el('span', '', n.a + (n.b ? ', ' + n.b : ''))); b.onclick = () => go(f.u); return b; }));\n    $('rl').replaceChildren(...s.recent.map(f => row(f.t || host(f.u), () => go(f.u))));\n  }\n  $('blk').replaceChildren(...s.block.map(h => row(h, () => {}, () => send({ c: 'block', h }), 'Kald\u0131r', h + ' engelini kald\u0131r')));\n}\nall('[data-c]').forEach(b => b.onclick = () => { send({ c: b.dataset.c }); if (b.dataset.c === 'home' || b.dataset.c === 'fwd') { $('d').close(); } if (b.dataset.c === 'fav') toast('Favorilere eklendi'); });\nall('[data-m]').forEach(b => b.onclick = () => send({ c: 'media', a: b.dataset.m }));\nall('[data-k]').forEach(b => b.onclick = () => send({ c: 'key', k: b.dataset.k }));\n$('ge').onclick = () => $('ps').showModal();\nall('[data-s]').forEach(b => b.onclick = () => send({ c: 'sleep', v: b.dataset.s === 'end' ? 'end' : +b.dataset.s }));\nconst rate = v => all('[data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === v));\nall('[data-r]').forEach(b => b.onclick = () => { rate(b.dataset.r); send({ c: 'media', a: 'x' + b.dataset.r }); });\nrate('1');\nall('[data-x]').forEach(b => b.onclick = () => b.closest('dialog').close());\nall('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d && d.id !== 'ask') d.close(); }));\nall('[data-o]').forEach(b => b.onclick = () => { edit = false; if (s) draw(); $('u').value = s ? s.url : ''; $('sheet').showModal(); $('u').focus(); $('u').select(); });\n$('ed').onclick = () => { edit = !edit; draw(); };\n$('more').onclick = () => $('d').showModal();\nall('[data-ps]').forEach(b => b.onclick = () => { $('d').close(); $('ps').showModal(); $('sl').previousElementSibling.scrollIntoView(); });\nall('[data-off]').forEach(b => b.onclick = () => { $('d').close(); $('off').showModal(); });\n// Afi\u015Fe \xE7ift dokunma: solda 10 sn geri, sa\u011Fda 10 sn ileri\nlet lt = 0, lx = 0;\n$('pa').onclick = e => { if (e.target.closest('button')) return; const t = Date.now(), side = e.clientX < innerWidth / 2 ? '-10' : '10'; if (t - lt < 350 && lx === side) { send({ c: 'media', a: side }); toast(side === '10' ? '10 saniye ileri' : '10 saniye geri'); lt = 0; } else lt = t; lx = side; };\n// Oynatma \xE7ubu\u011Fu: s\xFCr\xFCklerken yaln\u0131zca s\xFCre g\xF6sterilir, b\u0131rak\u0131nca TV sarar\nlet vat = 0, drag = false, held = 0;\nconst tm = x => { x = Math.max(0, Math.round(x)); const h = Math.floor(x / 3600), m = Math.floor(x % 3600 / 60), z = String(x % 60).padStart(2, '0'); return h ? h + ':' + String(m).padStart(2, '0') + ':' + z : m + ':' + z; };\nfunction show2(c) { $('tc').textContent = tm(c); $('rg').style.setProperty('--p', (s.vid.d ? c / s.vid.d * 100 : 0) + '%'); }\nfunction vidIn() { vat = Date.now(); const v = s.vid; $('sk').hidden = !v || !v.d; if (v && v.d) { $('rg').max = v.d; $('td').textContent = tm(v.d); tick(); } }\nfunction tick() { if (!s || !s.vid || !s.vid.d || drag || Date.now() < held) return; const c = Math.min(s.vid.d, s.vid.c + (s.vid.p ? 0 : (Date.now() - vat) / 1000 * s.vid.r)); $('rg').value = c; show2(c); }\nsetInterval(tick, 500);\n$('rg').oninput = () => { drag = true; $('sk').classList.add('dr'); show2(+$('rg').value); };\n$('rg').onchange = () => { drag = false; held = Date.now() + 1200; $('sk').classList.remove('dr'); send({ c: 'media', a: '@' + Math.round($('rg').value) }); };\nall('[data-z]').forEach(b => b.onclick = () => send({ c: 'sub', size: s.sub.size + +b.dataset.z }));\nall('[data-g]').forEach(b => b.onclick = () => send({ c: 'sub', delay: s.sub.delay + +b.dataset.g }));\nall('[data-b]').forEach(b => b.onclick = () => send({ c: 'sub', bg: b.dataset.b }));\n// TV sesi: bas\u0131l\u0131 tutunca s\xFCrer\nall('[data-v]').forEach(b => {\n  let t = null; const stop = () => { clearTimeout(t); t = null; }, k = b.dataset.v, hit = () => send({ c: 'tv', k });\n  b.onpointerdown = e => { e.preventDefault(); stop(); hit(); if (k !== 'mute' && s && s.rc === 'ok') { const again = () => { hit(); t = setTimeout(again, 170); }; t = setTimeout(again, 450); } };\n  b.onpointerup = b.onpointercancel = b.onpointerleave = stop; b.oncontextmenu = e => e.preventDefault();\n  b.onclick = e => { if (!e.detail) hit(); };\n});\n$('pw').onclick = () => $('off').showModal(); $('ok').onclick = () => { send({ c: 'tv', k: 'off' }); $('off').close(); };\n// Yap\u0131\u015Ft\u0131r\u0131lan ba\u011Flant\u0131 beklemeden TV'de a\xE7\u0131l\u0131r (payla\u015F\u0131lan metnin i\xE7indeki ba\u011Flant\u0131 da bulunur)\n$('u').onpaste = e => { const m = /https?:\\/\\/[^\\s\"'<>]+/.exec(e.clipboardData.getData('text')); if (m) { e.preventDefault(); $('u').value = m[0]; toast('TV\\'de a\xE7\u0131l\u0131yor'); go(m[0]); } };\n$('addr').onsubmit = e => { e.preventDefault(); if ($('u').value.trim()) go($('u').value); };\n$('type').onsubmit = e => { e.preventDefault(); send({ c: 'text', s: $('t').value }); $('t').value = ''; };\n$('bf').onsubmit = e => { e.preventDefault(); send({ c: 'block', h: $('b').value }); $('b').value = ''; };\n$('gf').onsubmit = e => { e.preventDefault(); code = $('g').value.trim().toLowerCase(); denied = false; put('code', code); open(); };\n$('yes').onclick = () => { send({ c: 'answer', yes: true }); $('ask').close(); }; $('no').onclick = $('ask').oncancel = () => { send({ c: 'answer', yes: false }); $('ask').close(); };\n$('zm').onclick = () => send({ c: 'zoom', d: -.25 }); $('zp').onclick = () => send({ c: 'zoom', d: .25 });\n// TV ekran\u0131\nlet dw = 0, dh = 0, dy0 = 0, dx0 = 0;\n// TV'den gelen sayfa kopyas\u0131. Betik \xE7al\u0131\u015Fmaz; yaln\u0131zca de\u011Fi\u015Fen yerler yenilenir ki titremesin.\nfunction same(a, b) {\n  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return a.replaceWith(a.ownerDocument.importNode(b, true));\n  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }\n  if (a.isEqualNode(b)) return;\n  for (const t of [...a.attributes]) if (!b.hasAttribute(t.name)) a.removeAttribute(t.name);\n  for (const t of b.attributes) if (a.getAttribute(t.name) !== t.value) { try { a.setAttribute(t.name, t.value); } catch (e) {} }\n  const x = [...a.childNodes], y = [...b.childNodes];\n  y.forEach((n, i) => x[i] ? same(x[i], n) : a.append(a.ownerDocument.importNode(n, true)));\n  x.slice(y.length).forEach(n => n.remove());\n}\nconst DSS = '<style>html{-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important;scroll-behavior:auto!important}*{animation-duration:0s!important;transition:none!important}::-webkit-scrollbar{display:none}[data-tvvideo]{background:#000 center/cover no-repeat!important;overflow:hidden!important;box-shadow:inset 0 0 0 2px #444!important}[data-tvvideo]::after{content:\"\\\\25B6\";display:flex;height:100%;align-items:center;justify-content:center;color:#fff;font:90px sans-serif}</style>';\nlet durl = '';\nfunction place() { const w = $('dm').contentWindow; if (!w || !w.document.body) return; w.scrollTo(dx0, dy0); w.document.querySelectorAll('[data-tvkay]').forEach(e => { e.scrollTop = +e.dataset.tvkay; }); }\nfunction page(o) {\n  const f = $('dm');\n  if (dw !== o.w || dh !== o.h) { dw = o.w; dh = o.h; f.style.width = dw + 'px'; f.style.height = dh + 'px'; }\n  dx0 = o.x; dy0 = o.y; f.hidden = false; $('im').hidden = true; $('scr').classList.add('has'); fit();\n  if (o.html) {\n    const h = /<\\/head>/i.test(o.html) ? o.html.replace(/<\\/head>/i, m => DSS + m) : DSS + o.html, d = f.contentDocument, u = s ? s.url : '';\n    if (durl === u && d && d.body && d.body.childNodes.length) same(d.documentElement, new DOMParser().parseFromString(h, 'text/html').documentElement);\n    else { durl = u; f.onload = place; f.srcdoc = h; setTimeout(place, 400); setTimeout(place, 1500); }\n  }\n  place();\n}\nlet vx = 0, vy = 0, vz = 1, bw = 1, bh = 1;\nfunction fit() {\n  const W = $('scr').clientWidth, H = $('scr').clientHeight, iw = dw || $('im').naturalWidth || 1280, ih = dh || $('im').naturalHeight || 720, k = Math.min(W / iw, H / ih);\n  bw = iw * k; bh = ih * k; const a = bw * vz, h = bh * vz;\n  vx = a <= W ? (W - a) / 2 : Math.min(0, Math.max(W - a, vx)); vy = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, vy));\n  $(dw ? 'dm' : 'im').style.transform = 'translate(' + vx + 'px,' + vy + 'px) scale(' + k * vz + ')';\n}\n// Siyah gelen g\xF6r\xFCnt\xFCy\xFC fark edip TV'den ba\u015Fka y\xF6ntem ister\nconst cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }); cv.width = 32; cv.height = 18;\nlet darkN = 0, bright = 0, seen = 0;\nfunction look() {\n  if (Date.now() - seen < 900) return; seen = Date.now();\n  cx.drawImage($('im'), 0, 0, 32, 18);\n  const d = cx.getImageData(0, 0, 32, 18).data; let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, d[i], d[i + 1], d[i + 2]);\n  bright = m;\n  if (m < 10 && s && s.on && !s.playing && !s.loading) { if (++darkN === 4) { darkN = 0; send({ c: 'dark' }); } } else darkN = 0;\n}\n$('im').onload = () => { fit(); look(); };\n$('bg').onclick = async () => {\n  if (document.fullscreenElement) return document.exitFullscreen();\n  try { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); } catch (e) { if (!matchMedia('(orientation:landscape)').matches) toast('B\xFCy\xFCtmek i\xE7in telefonu yan \xE7evirin'); }\n}; addEventListener('resize', fit);\n$('sn').onpointerdown = e => e.stopPropagation(); $('sn').onclick = () => send({ c: 'snap' });\nconst sp = new Map(); let s0 = 0, sd = 0, two = false, acc = 0, sa = null;\nconst rel = e => { const r = $('scr').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };\nconst frac = p => ({ x: (p[0] - vx) / (bw * vz), y: (p[1] - vy) / (bh * vz) });\n$('scr').onpointerdown = e => { $('scr').setPointerCapture(e.pointerId); sp.set(e.pointerId, rel(e)); if (sp.size === 1) { s0 = Date.now(); sd = 0; two = false; } else two = true; };\n$('scr').onpointermove = e => {\n  const o = sp.get(e.pointerId); if (!o) return;\n  const p = rel(e), dy = p[1] - o[1]; sd += Math.hypot(p[0] - o[0], dy);\n  if (sp.size === 2) {\n    const q = [...sp].find(k => k[0] !== e.pointerId)[1], d0 = Math.hypot(o[0] - q[0], o[1] - q[1]) || 1, d1 = Math.hypot(p[0] - q[0], p[1] - q[1]);\n    const m0 = [(o[0] + q[0]) / 2, (o[1] + q[1]) / 2], m1 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], z = Math.max(1, Math.min(5, vz * d1 / d0)), k = z / vz;\n    vx = m1[0] - (m0[0] - vx) * k; vy = m1[1] - (m0[1] - vy) * k; vz = z; fit();\n  } else if (!two && sd > 8) { acc -= dy * 1080 / (bh * vz) * 1.4; sa = frac(p); }\n  sp.set(e.pointerId, p);\n};\n$('scr').onpointerup = e => {\n  const p = sp.get(e.pointerId); sp.delete(e.pointerId);\n  if (!p || sp.size || two || sd > 8 || Date.now() - s0 > 600) return;\n  const f = frac(p); if (f.x < 0 || f.x > 1 || f.y < 0 || f.y > 1) return;\n  tapped = Date.now(); send({ c: picking ? 'pick' : 'tapat', x: f.x, y: f.y });\n  $('dot').style.left = p[0] + 'px'; $('dot').style.top = p[1] + 'px'; $('dot').animate([{ opacity: 1, transform: 'scale(.5)' }, { opacity: 0, transform: 'scale(1.3)' }], 400);\n};\n$('scr').onpointercancel = e => sp.delete(e.pointerId);\n// Dokunmatik alan\nlet ax = 0, ay = 0, sy = 0;\nsetInterval(() => {\n  if (ax || ay) { send({ c: 'move', x: Math.round(ax), y: Math.round(ay) }); ax = ay = 0; }\n  if (sy) { send({ c: 'scroll', y: Math.round(sy) }); sy = 0; }\n  if (acc && sa) { send({ c: 'scrollat', x: sa.x, y: sa.y, d: Math.round(acc) }); acc = 0; }\n}, 33);\nconst pts = new Map(); let t0 = 0, dist = 0, multi = false;\n$('pad').onpointerdown = e => { $('pad').setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { t0 = Date.now(); dist = 0; multi = false; } else multi = true; $('pad').className = 'd'; };\n$('pad').onpointermove = e => {\n  const p = pts.get(e.pointerId); if (!p) return;\n  const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; dist += Math.hypot(dx, dy);\n  if (multi) sy -= dy * 3; else if (dist > 5) { const k = 2 + Math.min(4, Math.hypot(dx, dy) / 5); ax += dx * k; ay += dy * k; }\n};\n$('pad').onpointerup = e => { pts.delete(e.pointerId); if (!pts.size) { $('pad').className = ''; if (!multi && dist < 8 && Date.now() - t0 < 350) { tapped = Date.now(); send({ c: 'tap' }); if (navigator.vibrate) navigator.vibrate(12); } } };\n$('pad').onpointercancel = e => { pts.delete(e.pointerId); $('pad').className = ''; };\nlet by = null;\n$('bar').onpointerdown = e => { $('bar').setPointerCapture(e.pointerId); by = e.clientY; };\n$('bar').onpointermove = e => { if (by !== null) { sy += (e.clientY - by) * 5; by = e.clientY; } };\n$('bar').onpointerup = $('bar').onpointercancel = () => by = null;\ntab('home'); setShow(show); open();\ntry { if (sessionStorage.yeni) { toast('G\xFCncellendi: ' + sessionStorage.yeni); delete sessionStorage.yeni; } } catch (e) {}\n</script></body></html>\n";
  }
});

// src/home.html
var require_home = __commonJS({
  "src/home.html"(exports2, module2) {
    module2.exports = "<!DOCTYPE html>\n<html lang=\"tr\"><head><meta charset=\"utf-8\"><title>Ana sayfa</title>\n<style>\n*{box-sizing:border-box}body{margin:0;height:100vh;background:#0d1615;color:#eef5f1;font-family:sans-serif;display:flex;overflow:hidden}\nmain{flex:1;padding:8vh 5vw 5vh;display:flex;flex-direction:column}\n#c{font-size:11vh;line-height:1;font-weight:300;letter-spacing:-.02em}#dt{font-size:2.8vh;color:#9db3ab;margin:1.4vh 0 5vh}\ninput{width:100%;font:inherit;font-size:3vh;padding:2.5vh 2vw;border:0;border-radius:5vh;background:#172422;color:#fff;outline:0}input:focus{background:#22332f;box-shadow:0 0 0 .4vh #f2b544}input::placeholder{color:#9db3ab}\n.g{display:flex;flex-wrap:wrap;margin:5vh -1vw 0 -2.2vw;max-height:42vh;overflow:hidden}\n.g a{width:9.400vw;margin:0 .6vw 3vh;padding:1.4vh 0;border-radius:2.4vh;color:#eef5f1;text-decoration:none;text-align:center}.g a:hover{background:#eef5f1;color:#0d1615}\n.g b{display:block;width:11vh;height:11vh;line-height:11vh;margin:0 auto;border-radius:3vh;font-size:5vh;color:#fff}.g span{display:block;margin-top:1.4vh;padding:0 .6vw;font-size:2.1vh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\nfooter{margin-top:auto;font-size:2vh;color:#9db3ab}\naside{width:27vw;margin:5vh 3vw 5vh 0;border-radius:4vh;background:#eef5f1;color:#0d1615;padding:4vh 2.4vw;display:flex;flex-direction:column;justify-content:center}\naside h1{font-size:3.2vh;line-height:1.25;margin:0 0 2vh}aside svg{width:100%;max-height:42vh;display:block}aside p{font-size:2.2vh;line-height:1.55;margin:2.4vh 0 0}aside strong{font-size:2.8vh}\n#ok{display:none;margin:5vh 4vw 0 0;font-size:2.2vh;color:#9db3ab;white-space:nowrap}#ok i{display:inline-block;width:1.4vh;height:1.4vh;border-radius:50%;background:#f2b544;margin-right:.6vw}\n#ok button{font:inherit;color:#eef5f1;background:#172422;border:0;border-radius:3vh;padding:1.2vh 1.2vw;margin-left:1vw}#ok button:hover{background:#eef5f1;color:#0d1615}\n.on aside{display:none}.on #ok{display:block}\n</style></head><body class=\"%%CLS%%\">\n<main><div id=\"c\">&nbsp;</div><div id=\"dt\">&nbsp;</div><form id=\"f\"><input id=\"q\" placeholder=\"Adres yaz\u0131n veya aray\u0131n\" autocomplete=\"off\"></form>\n<div class=\"g\">%%TILES%%</div><footer>%%AD%%. Kumandada k\u0131rm\u0131z\u0131: reklam engeli, ye\u015Fil: ana sayfa, sar\u0131: telefon kodu, mavi: tam ekran video</footer></main>\n<div id=\"ok\"><i></i>Telefon ba\u011Fl\u0131<button onclick=\"document.body.className=''\">QR kodu g\xF6ster</button></div>\n<aside><h1>Telefonla kontrol etmek i\xE7in okutun</h1>%%QR%%<p>veya telefonda a\xE7\u0131n:<br><strong>%%ADDR%%</strong><br>Kod: <strong>%%CODE%%</strong></p></aside>\n<script>\nvar D = ['Pazar', 'Pazartesi', 'Sal\u0131', '\xC7ar\u015Famba', 'Per\u015Fembe', 'Cuma', 'Cumartesi'], M = ['Ocak', '\u015Eubat', 'Mart', 'Nisan', 'May\u0131s', 'Haziran', 'Temmuz', 'A\u011Fustos', 'Eyl\xFCl', 'Ekim', 'Kas\u0131m', 'Aral\u0131k'];\nfunction p(n) { return (n < 10 ? '0' : '') + n; }\n(function tick() {\n  var d = new Date();\n  document.getElementById('c').textContent = p(d.getHours()) + ':' + p(d.getMinutes());\n  document.getElementById('dt').textContent = d.getDate() + ' ' + M[d.getMonth()] + ' ' + D[d.getDay()];\n  setTimeout(tick, 60000 - d % 60000 + 50);\n})();\ndocument.getElementById('f').onsubmit = function (e) {\n  e.preventDefault();\n  var s = document.getElementById('q').value.trim();\n  if (!s) return;\n  location.href = /^https?:\\/\\//i.test(s) ? s : /^[^\\s\\/]+\\.[^\\s\\/.]{2,}(\\/\\S*)?$/.test(s) ? 'https://' + s : 'https://www.google.com/search?q=' + encodeURIComponent(s);\n};\n</script></body></html>\n";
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
  ad: true,
  hide: {},
  allow: [],
  block: [],
  recent: [],
  altClick: false,
  q: "auto",
  tvKey: "",
  sleepOff: false,
  way: 0,
  easy: {},
  fine: [],
  sub: { size: 100, bg: "auto" },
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
var st = { url: "", title: "", blocked: 0, zoom: 1, loading: false, typing: false };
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
  putting = null;
  easy = 0;
  easyTry = null;
  mainFrame = null;
  w.onmessage = function(s) {
    if (s.lastIndexOf('{"method":"Network.dataReceived"', 0) === 0) {
      lastData = Date.now();
      var got = /"requestId":"([^"]+)"/.exec(s), len = /"dataLength":(\d+)/.exec(s);
      if (got && len && pend[got[1]]) pend[got[1]].n += Number(len[1]);
      return;
    }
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
    stopCast();
    push();
  };
  cdp("Page.enable");
  cdp("Runtime.enable");
  cdp("Network.enable", { maxTotalBufferSize: 1, maxResourceBufferSize: 1 });
  netOn = true;
  page("navigator.userAgent", function(e, r) {
    engine = r && r.result ? String(r.result.value) : "";
    var v = /Chrome\/([\d.]+)/.exec(engine), tz = !v && /Tizen (\d+\.\d+)/.exec(engine);
    plain = !!v;
    if (tz) v = [0, { "3.0": "47.0.2526.69", "4.0": "56.0.2924.0", "5.0": "63.0.3239.84", "5.5": "69.0.3497.106", "6.0": "76.0.3809.146", "6.5": "85.0.4183.93", "7.0": "94.0.4606.31", "8.0": "108.0.5359.1", "9.0": "120.0.6099.5" }[tz[1]] || "69.0.3497.106"];
    ua = v ? "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/" + v[1] + " Safari/537.36" : "";
    setUa();
    applyBlock("");
    guardOn();
    installScript(function() {
      cdp("Page.navigate", { url: HOME });
    });
    checkCast();
  });
}
var easy = 0;
var easyTry = null;
var errs = [];
var reqs = {};
var reqN = 0;
var pend = {};
var speeds = [];
function easyOf(u) {
  var h = hostOf(u);
  return easyTry && easyTry.h === h ? easyTry.v : cfg.easy[h] || 0;
}
function setEasy(v, cb) {
  if (easy === v) return cb && cb();
  easy = v;
  setUa();
  installScript(cb);
}
function fail(s) {
  if (errs.indexOf(s) < 0) {
    errs.push(s);
    if (errs.length > 8) errs.shift();
  }
}
function shortUrl(u) {
  return hostOf(u) + (url.parse(u).pathname || "").replace(/^.*\//, "/").slice(-30);
}
var lastData = 0;
var waited = 0;
function stuck(m) {
  if (!m.e && Date.now() - lastData < 5e3 && waited < 6) {
    waited++;
    everywhere("wait()");
    return;
  }
  var h = hostOf(st.url);
  if (!h || st.url === HOME) return;
  var why2 = (m.e ? "video hatas\u0131 " + m.e : m.s ? "video verisi gelmiyor" : "oynat\u0131c\u0131 videoyu y\xFCkleyemedi") + " (" + m.r + "/" + m.n + ")" + (errs.length ? "; " + errs.join("; ") : "");
  st.bad = why2.slice(0, 500);
  var v = easyOf(st.url), auto = cfg.fine.indexOf(h) < 0 || v > 0 && easyTry;
  if (auto && v < 2 && !(easyTry && easyTry.h !== h)) return tryEasy(h, v + 1);
  easyTry = null;
  if (!cfg.easy[h]) setEasy(0);
  push();
  send({ toast: "Video a\xE7\u0131lamad\u0131. Nedeni: Di\u011Fer > Sorun giderme" });
}
function tryEasy(h, v) {
  easyTry = { h, v };
  send({ toast: v === 1 ? "Video a\xE7\u0131lmad\u0131, uyumlu modda yeniden deneniyor" : "Son bir yol daha deneniyor" });
  net(true);
  setEasy(v, function() {
    cdp("Page.reload");
  });
  push();
}
function worked() {
  var h = hostOf(st.url), ch = false;
  if (!h || st.url === HOME) return;
  st.bad = "";
  if (easyTry && easyTry.h === h) {
    cfg.easy[h] = easyTry.v;
    easyTry = null;
    ch = true;
  }
  if (cfg.fine.indexOf(h) < 0) {
    cfg.fine.push(h);
    cfg.fine = cfg.fine.slice(-60);
    ch = true;
  }
  if (ch) {
    save();
    push();
  }
}
var putting = null;
var putAgain = false;
function installScript(cb) {
  if (putting) {
    putAgain = true;
    if (cb) putting.push(cb);
    return;
  }
  var mine = putting = cb ? [cb] : [];
  (function put() {
    putAgain = false;
    if (scriptId) cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptId });
    scriptId = null;
    var src = "(" + pageScript.toString() + ")(" + JSON.stringify(K) + "," + JSON.stringify(SECRET) + "," + JSON.stringify({ ad: cfg.ad, allow: cfg.allow, hide: cfg.hide, q: cfg.q, sub: cfg.sub, easy, desk: easy === 2 && !plain }) + ")";
    cdp("Page.addScriptToEvaluateOnNewDocument", { source: src }, function(e, r) {
      if (putting !== mine) return;
      if (e) lastError = "Betik eklenemedi: " + e.message;
      scriptId = r && r.identifier;
      if (putAgain) return put();
      putting = null;
      mine.forEach(function(f) {
        f();
      });
    });
  })();
}
function hostOf(u) {
  return (url.parse(u || "").hostname || "").replace(/^www\./, "");
}
function allowed(u) {
  return cfg.allow.indexOf(hostOf(u)) >= 0;
}
function inList(u) {
  var h = hostOf(u), all = HOSTS.concat(cfg.block);
  return all.some(function(d) {
    return h === d || h.slice(-d.length - 1) === "." + d;
  });
}
var applied = null;
function applyBlock(u, force) {
  var on = cfg.ad && !allowed(u);
  if (!conn || !force && applied === on + seqStart()) return;
  applied = on + seqStart();
  var list = [];
  if (on) HOSTS.concat(cfg.block).forEach(function(d) {
    list.push("*://" + d + "/*", "*://*." + d + "/*");
  });
  cdp("Network.setBlockedURLs", { urls: list });
}
function seqStart() {
  return conn ? conn.uid = conn.uid || Math.random() : 0;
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
    if (/^(move|click|back|home|media)$/.test(m.t)) keepOn();
    if (m.t === "move") move(m.x, m.y, true);
    else if (m.t === "click") click();
    else if (m.t === "back") back(true);
    else if (m.t === "home") run({ c: "home" });
    else if (m.t === "ad") run({ c: "ad" });
    else if (m.t === "media") media(m.a);
    else if (m.t === "alert") send({ toast: "Site uyar\u0131s\u0131: " + String(m.s).slice(0, 200) });
    else if (m.t === "playing") {
      if (m.v && quiet > Date.now()) {
        everywhere('media("pause")');
        return;
      }
      if (m.v && !playing) lookNext();
      setPlaying(!!m.v);
      if (m.v && m.m) measured(m.m, p.executionContextId);
    } else if (m.t === "needplay") send({ toast: "720p haz\u0131r, kald\u0131\u011F\u0131 yerden s\xFCrmesi i\xE7in videoyu ba\u015Flat\u0131n" });
    else if (m.t === "ended") {
      if (sleep && sleep.v === "end") doSleep();
    } else if (m.t === "pair") pair();
    else if (m.t === "hidden") {
      st.blocked += Number(m.n) || 0;
      push();
    } else if (m.t === "pos") {
      st.vid = { c: Number(m.c) || 0, d: Number(m.d) || 0, p: !!m.p, r: Number(m.r) || 1, subs: (m.subs || []).map(String), on: m.on };
      st.vidCtx = p.executionContextId;
      st.vidAt = Date.now();
      push();
    } else if (m.t === "skip") tapAt = Date.now();
    else if (m.t === "stuck") stuck(m);
    else if (m.t === "warm") warm();
    else if (m.t === "mend") {
      st.bad = "TV g\xF6r\xFCnt\xFCy\xFC \xE7\xF6zemedi (hata 3)";
      push();
      send({ toast: m.v ? "TV g\xF6r\xFCnt\xFCy\xFC \xE7\xF6zemedi, 720p ile deneniyor" : "TV bu videoyu \xE7\xF6zemiyor" });
      if (m.v === "yenile") {
        net(true);
        cdp("Page.reload");
      }
    } else if (m.t === "moved") worked();
    else if (m.t === "vinfo") {
      st.vinfo = String(m.s).slice(0, 400);
      push();
    } else if (m.t === "popup") {
      st.blocked++;
      push();
    } else if (m.t === "focus") {
      if (st.typing !== m.v) {
        st.typing = m.v;
        push();
      }
    } else if (m.t === "ready") {
      view.w = m.w || view.w;
      view.h = m.h || view.h;
      pos.x = Math.min(pos.x, view.w - 1);
      pos.y = Math.min(pos.y, view.h - 1);
      st.title = String(m.title || "").slice(0, 200);
      st.art = /^https?:\/\//.test(m.art) ? String(m.art).slice(0, 1e3) : "";
      if (st.zoom !== 1) call("zoom", [st.zoom]);
      if (st.url !== HOME && m.z !== void 0 && m.z !== easyOf(st.url) && st.fixed !== st.url) {
        st.fixed = st.url;
        return setEasy(easyOf(st.url), function() {
          cdp("Page.reload");
        });
      }
      remember();
      lookNext();
      push();
    }
  },
  "Page.frameNavigated": function(p) {
    if (p.frame.parentId) return;
    mainFrame = p.frame.id;
    var bad = p.frame.unreachableUrl;
    if (bad || /^chrome-error:/.test(p.frame.url)) {
      if (cfg.ad && inList(bad || st.want)) {
        st.blocked++;
        back(false);
      }
      return;
    }
    setPlaying(false);
    waited = 0;
    warmTill = 0;
    errs = [];
    reqs = {};
    reqN = 0;
    pend = {};
    speeds = [];
    st.bad = "";
    st.vinfo = "";
    if (easyTry && easyTry.h !== hostOf(p.frame.url)) easyTry = null;
    setEasy(easyOf(p.frame.url));
    copyRev = 0;
    st.vid = null;
    st.art = "";
    st.delay = 0;
    st.film = false;
    st.levels = [];
    st.next = false;
    st.url = p.frame.url;
    st.title = "";
    st.blocked = 0;
    st.typing = false;
    st.diag = "";
    applyBlock(st.url);
    if (unguarded() !== guardOff) guardOn();
    push();
  },
  "Network.requestIntercepted": function(p) {
    var o = { interceptionId: p.interceptionId };
    if (p.isNavigationRequest !== false && hijack(p)) {
      o.errorReason = "Aborted";
      st.blocked++;
      push();
    }
    var go2 = function() {
      cdp("Network.continueInterceptedRequest", o);
    };
    if (!o.errorReason && p.frameId === mainFrame && p.isNavigationRequest !== false && easyOf(p.request.url) !== easy) setEasy(easyOf(p.request.url));
    go2();
  },
  "Page.navigatedWithinDocument": function(p) {
    if (p.frameId === mainFrame) {
      st.url = p.url;
      push();
      lookNext();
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
  "Network.requestWillBeSent": function(p) {
    if (reqN < 400 && /^(XHR|Fetch|Media|Script|Other)$/.test(p.type)) {
      reqN++;
      reqs[p.requestId] = p.request.url;
    }
    if (/^(Document|Script|Stylesheet|XHR|Fetch)$/.test(p.type) && p.frameId !== mainFrame) pend[p.requestId] = { u: p.request.url, y: p.type, t: Date.now(), n: 0 };
    if (p.type === "Document" && p.frameId === mainFrame) st.want = p.request.url;
  },
  "Network.loadingFinished": function(p) {
    var q = pend[p.requestId];
    if (q && q.n > 1e5) {
      speeds.push(Math.round(q.n / 1024) + " KB " + ((Date.now() - q.t) / 1e3).toFixed(1) + " sn");
      speeds = speeds.slice(-5);
    }
    delete pend[p.requestId];
  },
  "Network.loadingFailed": function(p) {
    delete pend[p.requestId];
    if (p.blockedReason === "inspector") {
      st.blocked++;
      push();
      if (p.type === "Script" && reqs[p.requestId]) fail("engellenen betik " + shortUrl(reqs[p.requestId]));
    } else if (!p.canceled && reqs[p.requestId]) fail((p.blockedReason || p.errorText || "hata").replace("net::", "") + " " + shortUrl(reqs[p.requestId]));
  },
  "Network.responseReceived": function(p) {
    if (p.response.status >= 400 && /^(XHR|Fetch|Media|Script)$/.test(p.type)) fail(p.response.status + " " + shortUrl(p.response.url));
  },
  "Runtime.exceptionThrown": function(p) {
    var d = p.exceptionDetails || {}, t = d.exception && d.exception.description || d.text || "";
    fail(t.split("\n")[0].slice(0, 90) + " " + (d.url ? shortUrl(d.url) : "g\xF6m\xFCl\xFC") + ":" + ((d.lineNumber || 0) + 1));
  },
  "Page.screencastFrame": function(p) {
    if (!cast) {
      cdp("Page.screencastFrameAck", { sessionId: p.sessionId });
      return;
    }
    cast.got = true;
    var c = cast, wait = Math.max(0, 120 - (Date.now() - (c.last || 0)));
    frame(p.data, function() {
      setTimeout(function() {
        c.last = Date.now();
        cdp("Page.screencastFrameAck", { sessionId: p.sessionId });
      }, wait);
    });
  },
  "Page.javascriptDialogOpening": function(p) {
    if (p.type === "confirm" && phones.length) {
      send({ ask: String(p.message || "Onayl\u0131yor musunuz?").slice(0, 500), site: hostOf(st.url) });
      askT = setTimeout(function() {
        answer(false);
      }, 3e4);
    } else {
      askT = 1;
      setTimeout(function() {
        answer(p.type === "beforeunload" || p.type === "alert");
      }, 30);
    }
  },
  "Page.javascriptDialogClosed": function() {
    clearTimeout(askT);
    askT = null;
    send({ ask: "" });
  }
};
var saveT = null;
function remember() {
  if (!/^https?:/.test(st.url) || st.url === HOME || !st.title) return;
  var h = hostOf(st.url);
  cfg.recent = cfg.recent.filter(function(r) {
    return r.u !== st.url && !(hostOf(r.u) === h && r.t === st.title);
  });
  cfg.recent.unshift({ t: st.title.slice(0, 120), u: st.url, i: st.art || "" });
  cfg.recent = cfg.recent.slice(0, 10);
  clearTimeout(saveT);
  saveT = setTimeout(save, 3e3);
}
function paired() {
  if (st.url === HOME) page("document.body.className='" + (phones.length ? "on" : "") + "'");
}
var rcState = "";
var rcWhy = "";
var rc = remote({
  ip: lanIp,
  token: function() {
    return cfg.tvKey;
  },
  save: function(t) {
    cfg.tvKey = t;
    save();
  },
  status: function(s, why2) {
    var was = rcState;
    rcState = s;
    rcWhy = why2;
    push();
    if (s === "bekle") {
      send({ toast: "TV izin soruyor, kumandayla \u0130zin ver deyin" });
    } else if (s === "ok" && was === "bekle") send({ toast: "TV izin verdi, ses ve kapatma haz\u0131r" });
    else if (s === "izin" || s === "yok") send({ toast: "TV kumanda izni vermedi, d\xFC\u011Fmeler art\u0131k videonun sesini de\u011Fi\u015Ftirir" });
  }
});
var offT = null;
function powerIn(ms) {
  clearTimeout(offT);
  offT = setTimeout(function() {
    offT = null;
    rc.key("off");
  }, ms);
}
function keepOn() {
  if (offT) {
    clearTimeout(offT);
    offT = null;
    send({ toast: "TV kapatma iptal edildi" });
  }
}
var sleep = null;
var sleepT = null;
var quiet = 0;
function everywhere(expr) {
  Object.keys(contexts).forEach(function(id) {
    cdp("Runtime.evaluate", { expression: "window." + K + "&&" + K + "." + expr, contextId: Number(id) });
  });
}
function setSleep(v) {
  clearInterval(sleepT);
  quiet = 0;
  sleep = v === "end" ? { v } : v ? { v, at: Date.now() + v * 6e4, warned: false } : null;
  if (sleep && sleep.at) sleepT = setInterval(tickSleep, 5e3);
  push();
}
function tickSleep() {
  var left = sleep.at - Date.now();
  if (left <= 0) return doSleep();
  if (left <= 6e4 && !sleep.warned) {
    sleep.warned = true;
    everywhere('note("Uyku zamanlay\u0131c\u0131s\u0131: 1 dakika sonra ' + (cfg.sleepOff ? "TV kapanacak" : "duracak") + '")');
    send({ toast: cfg.sleepOff ? "TV 1 dakika sonra kapanacak" : "Video 1 dakika sonra duracak" });
    push();
  }
}
function doSleep() {
  var end = sleep && sleep.v === "end";
  setSleep(null);
  quiet = Date.now() + 6e4;
  everywhere('media("pause")');
  if (cfg.sleepOff) {
    var s = end ? "Video bitti, TV 30 saniye sonra kapanacak. Vazge\xE7mek i\xE7in bir tu\u015Fa bas\u0131n" : "TV kapan\u0131yor";
    everywhere("note(" + JSON.stringify(s) + ")");
    send({ toast: s });
    return powerIn(end ? 3e4 : 3e3);
  }
  everywhere('note("Uyku zamanlay\u0131c\u0131s\u0131 videoyu durdurdu")');
  send({ toast: "Uyku zamanlay\u0131c\u0131s\u0131 videoyu durdurdu" });
}
function why() {
  var ids = Object.keys(contexts), out = [], left = ids.length, done = false;
  function fin() {
    if (done) return;
    done = true;
    st.diag = ["S\xFCr\xFCm " + VER + (!cfg.ad ? ", reklam engelleyici KAPALI" : allowed(st.url) ? ", bu sitede engelleme kapal\u0131" : "") + ", kip " + easy + ", " + Math.round(process.uptime() / 60) + " dk a\xE7\u0131k, bellek " + Math.round(process.memoryUsage().rss / 1048576) + " MB"].concat(out, errs.length ? ["HATALAR " + errs.join("; ")] : []).join("\n").slice(0, 3e3);
    push();
  }
  if (!left) return fin();
  Object.keys(pend).slice(0, 8).forEach(function(id) {
    var q = pend[id], s = Math.round((Date.now() - q.t) / 1e3);
    if (s >= 3) out.push("BEKLEYEN " + q.y + " " + s + " sn " + Math.round(q.n / 1024) + " KB " + shortUrl(q.u));
  });
  if (speeds.length) out.push("\u0130NEN " + speeds.join(", "));
  setTimeout(fin, 6e3);
  ids.forEach(function(id) {
    cdp("Runtime.evaluate", { expression: "window." + K + "&&" + K + ".why()", contextId: Number(id), returnByValue: true, awaitPromise: true }, function(e, r) {
      var v = !e && r.result && r.result.value;
      if (v) out.push(String(v).slice(0, 900));
      if (--left === 0) fin();
    });
  });
}
var nextT = null;
function lookNext() {
  clearTimeout(nextT);
  nextT = setTimeout(function() {
    page("!!(window." + K + "&&" + K + ".hasNext())", function(e, r) {
      var v = !e && !!r.result && r.result.value === true && st.url !== HOME;
      if (v !== st.next) {
        st.next = v;
        push();
      }
    });
  }, 600);
}
var cast = null;
var frameDone = null;
var frameT = null;
function viewers() {
  return phones.filter(function(p) {
    return p.wants;
  });
}
function frame(data, next) {
  viewers().forEach(function(p) {
    p.send('{"img":"' + data + '"}');
  });
  clearTimeout(frameT);
  frameDone = function() {
    clearTimeout(frameT);
    frameDone = null;
    next();
  };
  frameT = setTimeout(function() {
    if (frameDone) frameDone();
  }, 1500);
}
var playing = false;
var playT = null;
var snapT = null;
var netOn = true;
var lightT = null;
var engine = "";
var m10 = [];
function net(on) {
  if (!conn || netOn === on) return;
  netOn = on;
  if (on) {
    cdp("Network.enable", { maxTotalBufferSize: 1, maxResourceBufferSize: 1 });
    setUa();
    applyBlock(st.url, true);
    guardOn();
  } else cdp("Network.disable");
}
function lighten() {
  clearTimeout(lightT);
  lightT = setTimeout(function() {
    if (playing) net(false);
  }, 15e3);
}
var guardOff = false;
var tapAt = 0;
var meantAt = 0;
var held = { h: "", t: 0 };
function unguarded() {
  return !cfg.ad || allowed(st.url);
}
function guardOn() {
  guardOff = unguarded();
  cdp("Network.setRequestInterception", { patterns: guardOff ? [] : [{ urlPattern: "*", resourceType: "Document" }] });
}
function touched() {
  tapAt = Date.now();
  if (playing) {
    net(true);
    lighten();
  }
}
function root2(h) {
  return h.split(".").slice(/\.(com|net|org|gov|edu|co|gen|bel|web|info|tv)\.[a-z]{2}$/.test(h) ? -3 : -2).join(".");
}
function hijack(p) {
  if (!cfg.ad || allowed(st.url) || p.frameId !== mainFrame || st.url === HOME) return false;
  var to = hostOf(p.request.url), now = Date.now();
  if (!to || root2(to) === root2(hostOf(st.url)) || now - meantAt < 8e3) return false;
  if (inList(p.request.url)) return true;
  if (!st.film || now - tapAt > 6e3) return false;
  if (held.h === to && now - held.t < 2e4) return false;
  held = { h: to, t: now };
  send({ toast: to + " sitesine y\xF6nlendirme durduruldu. Gitmek istiyorsan\u0131z yeniden dokunun" });
  return true;
}
var ua = "";
var plain = true;
function setUa() {
  if (ua) cdp("Network.setUserAgentOverride", { userAgent: plain === (easy !== 2) ? ua : engine });
}
function measured(m, ctx) {
  st.levels = (m.lv || []).slice(0, 10);
  st.vctx = ctx;
  m10.push(m);
  if (m10.length > 6) m10.shift();
  var s = 0, d = 0, low = 0;
  m10.forEach(function(x) {
    s += x.s;
    d += x.d;
    if (x.a < 3 && !x.live) low++;
  });
  d = Math.round(d / m10.length);
  st.health = { h: m.h, a: m.a, d, s, live: m.live, can: m.can, why: s || low > 2 ? "net" : d >= 10 ? "tv" : "ok" };
  if (cfg.q === "auto" && m.can && m.h > 720 && (s >= 3 || m10.length >= 4 && d >= 15)) {
    m10 = [];
    cdp("Runtime.evaluate", { expression: "window." + K + "&&" + K + ".lower()", contextId: ctx, returnByValue: true }, function(e, r) {
      var v = !e && r.result && r.result.value;
      if (!v) return;
      send({ toast: "Donma s\xFCrd\xFC\u011F\xFC i\xE7in 720p'ye ge\xE7iliyor" });
      if (v === "yenile") {
        net(true);
        cdp("Page.reload");
      }
    });
  }
  push();
}
function setPlaying(on) {
  clearTimeout(playT);
  if (on) playT = setTimeout(function() {
    setPlaying(false);
  }, 13e3);
  if (on === playing) return;
  playing = on;
  checkCast();
  clearTimeout(lightT);
  if (on) {
    m10 = [];
    st.health = null;
    st.film = true;
    lighten();
  } else {
    st.health = null;
    net(true);
  }
  push();
  Object.keys(contexts).forEach(function(id) {
    cdp("Runtime.evaluate", { expression: "window." + K + "&&" + K + ".calm(" + on + ")", contextId: Number(id) });
  });
}
function snap(ms) {
  if (!playing || !viewers().length) return;
  clearTimeout(snapT);
  snapT = setTimeout(function() {
    if (!playing) return;
    if (cfg.way) {
      askCopy(function(o) {
        if (o) sendCopy(o, function() {
        });
      });
      return;
    }
    cdp("Page.captureScreenshot", { format: "jpeg", quality: 40 }, function(e, r) {
      if (!e && r && r.data) viewers().forEach(function(p) {
        p.send('{"img":"' + r.data + '"}');
      });
    });
  }, ms);
}
var warmTill = 0;
function warm() {
  if (playing) return;
  warmTill = Date.now() + 2e4;
  checkCast();
  everywhere("calm(true)");
  setTimeout(function() {
    if (warmTill && Date.now() >= warmTill - 100) {
      warmTill = 0;
      if (!playing) everywhere("calm(false)");
      checkCast();
    }
  }, 2e4);
}
function checkCast() {
  if (conn && !playing && Date.now() >= warmTill && viewers().length) {
    if (!cast) startCast();
  } else stopCast();
}
function darker() {
  if (!cast || playing || cfg.way) return;
  useCopy("siyah");
}
function useCopy(why2) {
  castWhy = why2;
  stopCast();
  cfg.way = 1;
  save();
  checkCast();
  push();
}
var castWhy = "";
function startCast() {
  var c = cast = { got: false };
  if (cfg.way) return copy(c);
  cdp("Page.startScreencast", { format: "jpeg", quality: 50, maxWidth: 1280, maxHeight: 720, everyNthFrame: 2 }, function(e) {
    if (e && cast === c && !c.got) useCopy(e.message);
  });
  c.t = setTimeout(function() {
    if (cast === c && !c.got) useCopy("g\xF6r\xFCnt\xFC gelmedi");
  }, 3e3);
}
function stopCast() {
  if (!cast) return;
  clearTimeout(cast.t);
  cast = null;
  if (frameDone) frameDone();
  if (!cfg.way) cdp("Page.stopScreencast");
}
var copyRev = 0;
function askCopy(cb) {
  var done = false, t = setTimeout(function() {
    fin(null);
  }, 6e3);
  function fin(v) {
    if (!done) {
      done = true;
      clearTimeout(t);
      cb(v);
    }
  }
  page("window." + K + "&&" + K + ".dom(" + copyRev + ")", function(e, r) {
    var o = null;
    try {
      o = JSON.parse(r.result.value);
    } catch (x) {
    }
    fin(o);
  });
}
function sendCopy(o, next) {
  copyRev = o.r;
  var s = JSON.stringify({ dom: o });
  viewers().forEach(function(p) {
    p.send(s);
  });
  clearTimeout(frameT);
  frameDone = function() {
    clearTimeout(frameT);
    frameDone = null;
    next();
  };
  frameT = setTimeout(function() {
    if (frameDone) frameDone();
  }, 4e3);
}
function copy(c) {
  if (cast !== c) return;
  var asked = Date.now();
  askCopy(function(o) {
    if (cast !== c) return;
    function again(ms) {
      if (cast === c) {
        clearTimeout(c.t);
        c.t = setTimeout(function() {
          copy(c);
        }, ms);
      }
    }
    if (!o) return again(1200);
    var same = c.last === o.r + ":" + o.x + ":" + o.y;
    c.last = o.r + ":" + o.x + ":" + o.y;
    if (same) return again(c.hurry > Date.now() ? 250 : 600);
    if (o.html) c.full = Date.now() + (o.ms || 0) * 10;
    sendCopy(o, function() {
      again(o.html ? Math.min(15e3, Math.max(c.hurry > Date.now() ? 800 : 2e3, (o.ms || 0) * 20, (Date.now() - asked) * 5)) : 120);
    });
  });
}
function hurry() {
  if (!cast || !cfg.way) return;
  var c = cast;
  c.hurry = Date.now() + 2500;
  if (!frameDone && Date.now() - (c.full || 0) > 1500) {
    clearTimeout(c.t);
    c.t = setTimeout(function() {
      copy(c);
    }, 200);
  }
}
function at(m) {
  pos.x = Math.max(0, Math.min(1, Number(m.x) || 0)) * (view.w - 1);
  pos.y = Math.max(0, Math.min(1, Number(m.y) || 0)) * (view.h - 1);
}
function pick() {
  page("window." + K + "&&" + K + ".pick(" + Math.round(pos.x) + "," + Math.round(pos.y) + ")", function(e, r) {
    var o;
    try {
      o = JSON.parse(r.result.value);
    } catch (x) {
      return send({ toast: "Burada gizlenecek bir \xF6\u011Fe bulunamad\u0131" });
    }
    var l = cfg.hide[o.h] = cfg.hide[o.h] || [];
    if (l.indexOf(o.q) < 0) l.push(o.q);
    if (l.length > 100) l.shift();
    save();
    installScript();
    push();
    send({ toast: "Gizlendi, bu sitede bir daha g\xF6r\xFCnmeyecek" });
  });
}
var askT = null;
function answer(yes) {
  if (!askT) return;
  clearTimeout(askT);
  askT = null;
  cdp("Page.handleJavaScriptDialog", { accept: !!yes });
}
var moving = false;
var dirty = false;
function move(dx, dy, edge) {
  var ny = pos.y + dy;
  if (edge && ny >= view.h - 2 && dy > 0) call("scroll", [pos.x, pos.y, dy * 5]);
  if (edge && ny <= 0 && dy < 0) call("scroll", [pos.x, pos.y, dy * 5]);
  pos.x = Math.max(0, Math.min(view.w - 2, pos.x + dx));
  pos.y = Math.max(0, Math.min(view.h - 2, ny));
  dirty = true;
  flush();
}
var hoverAt = 0;
var hoverT = null;
function hover() {
  clearTimeout(hoverT);
  hoverT = null;
  hoverAt = Date.now();
  cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: Math.round(pos.x), y: Math.round(pos.y) });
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
function click() {
  touched();
  clearTimeout(hoverT);
  hoverT = null;
  var x = Math.round(pos.x), y = Math.round(pos.y);
  call("cursor", [x, y]);
  if (cfg.altClick) return call("click", [x, y]);
  cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  cdp("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
  cdp("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
}
function hist(d, none) {
  cdp("Page.getNavigationHistory", {}, function(e, r) {
    if (e) return;
    var n = r.entries[r.currentIndex + d];
    if (!n || /:8081\/module\//.test(n.url)) return none && none();
    cdp("Page.navigateToHistoryEntry", { entryId: n.id });
  });
}
function back(fromRemote) {
  meantAt = Date.now();
  if (fromRemote && st.url === HOME) return call("exit", []);
  hist(-1, function() {
    cdp("Page.navigate", { url: HOME });
  });
}
function media(a) {
  var ids = Object.keys(contexts);
  (function next() {
    var id = ids.shift();
    if (!id) return send({ toast: "Bu sayfada video bulunamad\u0131" });
    cdp("Runtime.evaluate", { expression: "!!window." + K + "&&" + K + ".media(" + JSON.stringify(String(a)) + ")", contextId: Number(id), userGesture: true, returnByValue: true }, function(e, r) {
      if (e || !r.result || r.result.value !== true) next();
    });
  })();
}
function go(s) {
  s = String(s || "").trim().slice(0, 4e3);
  if (!s) return;
  var guess = false;
  if (!/^https?:\/\//i.test(s)) {
    if (/^[^\s\/]+\.[^\s\/.]{2,}(:\d+)?(\/\S*)?$/.test(s) && !/^[a-z]+:/i.test(s)) {
      s = "https://" + s;
      guess = true;
    } else s = "https://www.google.com/search?q=" + encodeURIComponent(s);
  }
  net(true);
  applyBlock(s);
  cdp("Page.navigate", { url: s }, function(e, r) {
    if (r && r.errorText && r.errorText !== "net::ERR_ABORTED") {
      if (guess) cdp("Page.navigate", { url: s.replace(/^https/, "http") }, function(e2, r2) {
        if (r2 && r2.errorText) send({ toast: "Sayfa a\xE7\u0131lamad\u0131" });
      });
      else send({ toast: "Sayfa a\xE7\u0131lamad\u0131" });
    }
  });
}
var KEYS = { Enter: 13, Backspace: 8, Tab: 9, Escape: 27 };
function key(k) {
  var c = KEYS[k];
  if (!c) return;
  var o = { type: k === "Enter" ? "keyDown" : "rawKeyDown", key: k, code: k, windowsVirtualKeyCode: c, nativeVirtualKeyCode: c };
  if (k === "Enter") o.text = "\r";
  cdp("Input.dispatchKeyEvent", o);
  cdp("Input.dispatchKeyEvent", { type: "keyUp", key: k, code: k, windowsVirtualKeyCode: c, nativeVirtualKeyCode: c });
}
function domain(h) {
  h = String(h || "").trim().toLowerCase();
  if (/^https?:/.test(h)) h = url.parse(h).hostname || "";
  h = h.replace(/^www\./, "").replace(/\/.*$/, "");
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h) ? h : "";
}
function toggle(list, v) {
  var i = list.indexOf(v);
  if (i < 0) list.push(v);
  else list.splice(i, 1);
}
function adChanged(msg) {
  save();
  applyBlock(st.url, true);
  guardOn();
  installScript(function() {
    if (st.url !== HOME) cdp("Page.reload");
  });
  call("toast", [msg]);
  push();
}
function num(v, lim) {
  v = Number(v) || 0;
  return Math.max(-lim, Math.min(lim, v));
}
function run(m, who) {
  if (/^(tap|tapat|media|go|next|move|back|home|scroll|scrollat|key|text)$/.test(m.c)) {
    if (/^(tap|tapat|media|go|next)$/.test(m.c)) quiet = 0;
    keepOn();
  }
  if (/^(go|home|back|fwd|reload|next|text|key)$/.test(m.c)) meantAt = Date.now();
  if (/^(tapat|pick)$/.test(m.c)) snap(700);
  if (/^(tap|tapat|pick|scroll|scrollat|text|key|zoom)$/.test(m.c)) hurry();
  switch (m.c) {
    case "cast":
      who.wants = m.on === true;
      copyRev = 0;
      if (cast) cast.last = "";
      checkCast();
      hurry();
      if (who.wants) snap(100);
      break;
    case "tv":
      if (!/^(up|down|mute|off)$/.test(m.k)) break;
      if (m.k !== "off" && (rcState === "izin" || rcState === "yok")) media(m.k === "mute" ? "mute" : m.k === "up" ? "v+" : "v-");
      else rc.key(m.k);
      break;
    case "sub":
      var o = {};
      if (m.size !== void 0) {
        cfg.sub.size = o.size = Math.max(50, Math.min(300, Math.round(num(m.size, 300))));
      }
      if (/^(auto|yok|koyu)$/.test(m.bg)) cfg.sub.bg = o.bg = m.bg;
      if (m.delay !== void 0) st.delay = o.delay = Math.round(num(m.delay, 60) * 2) / 2;
      if (m.on !== void 0) o.on = Math.round(num(m.on, 50));
      if (o.size || o.bg) {
        save();
        installScript();
        everywhere("sub(" + JSON.stringify({ size: o.size, bg: o.bg }) + ")");
      }
      if ((o.delay !== void 0 || o.on !== void 0) && contexts[st.vidCtx]) cdp("Runtime.evaluate", { expression: "window." + K + "&&" + K + ".sub(" + JSON.stringify({ delay: o.delay, on: o.on }) + ")", contextId: st.vidCtx });
      push();
      break;
    case "rcpair":
      rc.pair();
      break;
    case "sleepoff":
      cfg.sleepOff = !cfg.sleepOff;
      save();
      push();
      if (cfg.sleepOff) rc.pair();
      break;
    case "sleep":
      setSleep(m.v === "end" ? "end" : [30, 60, 90].indexOf(m.v) >= 0 ? m.v : null);
      break;
    case "next":
      net(true);
      page("!!(window." + K + "&&" + K + ".next())", function(e, r) {
        if (e || !r.result || r.result.value !== true) send({ toast: "Sonraki b\xF6l\xFCm bulunamad\u0131" });
      });
      break;
    case "update":
      look(true);
      break;
    case "dark":
      darker();
      break;
    case "why":
      why();
      break;
    case "easy":
      (function() {
        var h2 = hostOf(st.url);
        if (!h2 || st.url === HOME) return;
        easyTry = null;
        if (cfg.easy[h2]) delete cfg.easy[h2];
        else cfg.easy[h2] = 1;
        save();
        net(true);
        setEasy(cfg.easy[h2] || 0, function() {
          cdp("Page.reload");
        });
        push();
      })();
      break;
    case "q":
      if (!/^(auto|\d{3,4})$/.test(m.v)) break;
      cfg.q = String(m.v);
      save();
      push();
      installScript(function() {
        if (!contexts[st.vctx]) return;
        cdp("Runtime.evaluate", { expression: "window." + K + "&&" + K + ".quality(" + JSON.stringify(cfg.q) + ")", contextId: st.vctx, returnByValue: true }, function(e, r) {
          var v = !e && r.result && r.result.value;
          if (v === "ok") send({ toast: "Kalite de\u011Fi\u015Fti, birka\xE7 saniye i\xE7inde g\xF6r\xFCn\xFCr" });
          else if (v === "yenile") {
            net(true);
            send({ toast: "Sayfa yenileniyor, film kald\u0131\u011F\u0131 yerden s\xFCrecek" });
            cdp("Page.reload");
          } else send({ toast: "Bu sitede kalite buradan de\u011Fi\u015Fmiyor, oynat\u0131c\u0131n\u0131n kendi di\u015Flisini kullan\u0131n" });
        });
      });
      break;
    case "snap":
      snap(0);
      break;
    case "got":
      if (frameDone) frameDone();
      break;
    case "tapat":
      at(m);
      click();
      break;
    case "scrollat":
      at(m);
      call("scroll", [Math.round(pos.x), Math.round(pos.y), num(m.d, 5e3)]);
      break;
    case "pick":
      at(m);
      pick();
      break;
    case "unhide":
      delete cfg.hide[url.parse(st.url).hostname];
      save();
      installScript(function() {
        cdp("Page.reload");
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
    case "go":
      go(m.u);
      break;
    case "back":
      back(false);
      break;
    case "answer":
      answer(m.yes === true);
      break;
    case "fwd":
      hist(1);
      break;
    case "reload":
      cdp("Page.reload");
      break;
    case "home":
      cdp("Page.navigate", { url: HOME });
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
    case "media":
      if (/^(toggle|play|pause|mute|full|-?\d+|x[\d.]{1,4}|@\d{1,6}(\.\d+)?)$/.test(m.a)) media(m.a);
      break;
    case "zoom":
      st.zoom = Math.max(0.5, Math.min(3, Math.round((st.zoom + num(m.d, 1)) * 100) / 100));
      call("zoom", [st.zoom]);
      push();
      break;
    case "ad":
      cfg.ad = !cfg.ad;
      adChanged(cfg.ad ? "Reklam engelleyici a\xE7\u0131k" : "Reklam engelleyici kapal\u0131");
      break;
    case "site":
      var h = hostOf(st.url);
      if (!h || st.url === HOME) break;
      toggle(cfg.allow, h);
      adChanged(allowed(st.url) ? h + " i\xE7in reklam engelleme kapal\u0131" : h + " i\xE7in reklam engelleme a\xE7\u0131k");
      break;
    case "block":
      var d = domain(m.h);
      if (d) {
        toggle(cfg.block, d);
        adChanged("Engel listesi g\xFCncellendi");
      } else send({ toast: "Ge\xE7erli bir alan ad\u0131 yaz\u0131n" });
      break;
    case "alt":
      cfg.altClick = !cfg.altClick;
      save();
      push();
      break;
    case "fav":
      if (!/^https?:/.test(st.url) || st.url === HOME) {
        send({ toast: "\xD6nce bir site a\xE7\u0131n" });
        break;
      }
      if (!cfg.favs.some(function(f) {
        return f.u === st.url;
      })) cfg.favs.push({ t: (st.title || hostOf(st.url)).slice(0, 60), u: st.url });
      if (cfg.favs.length > 40) cfg.favs.shift();
      save();
      push();
      break;
    case "clear":
      cfg.recent = [];
      save();
      push();
      break;
    case "unfav":
      cfg.favs = cfg.favs.filter(function(f) {
        return f.u !== m.u;
      });
      save();
      push();
      if (st.url === HOME) cdp("Page.reload");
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
  var v = st.vid;
  if (!v) return null;
  var c = v.c + (v.p ? 0 : (Date.now() - st.vidAt) / 1e3 * v.r);
  return { c: Math.round((v.d ? Math.min(c, v.d) : c) * 10) / 10, d: v.d, p: v.p, r: v.r, subs: v.subs, on: v.on };
}
function state() {
  return { state: {
    diag: st.diag || "",
    easy,
    bad: st.bad || "",
    vinfo: st.vinfo ? st.vinfo + (errs.length ? "; " + errs.join("; ") : "") : "",
    on: !!conn,
    url: st.url === HOME ? "" : st.url,
    home: st.url === HOME,
    title: st.title,
    art: st.art || "",
    blocked: st.blocked,
    zoom: st.zoom,
    playing,
    loading: st.loading,
    typing: st.typing,
    ad: cfg.ad,
    siteOff: allowed(st.url),
    favs: cfg.favs,
    recent: cfg.recent,
    block: cfg.block,
    alt: cfg.altClick,
    rc: rcState || (cfg.tvKey ? "ok" : ""),
    rcWhy,
    vid: vidNow(),
    sub: { size: cfg.sub.size, bg: cfg.sub.bg, delay: st.delay || 0 },
    sleepOff: cfg.sleepOff,
    sleep: sleep ? { v: sleep.v, m: sleep.at ? Math.max(1, Math.ceil((sleep.at - Date.now()) / 6e4)) : 0 } : null,
    next: !!st.next,
    q: cfg.q,
    levels: st.levels || [],
    health: st.health || null,
    ver: VER,
    upd: upd ? upd.ver : "",
    engine: (/Chrome\/[\d.]+/.exec(engine) || ["TV kimli\u011Fi"])[0] + " " + (/Tizen [\d.]+/.exec(engine) || [""])[0],
    way: cfg.way ? "sayfa kopyas\u0131" + (castWhy ? " (" + castWhy + ")" : "") : "canl\u0131",
    net: netOn,
    hidden: (cfg.hide[url.parse(st.url).hostname] || []).length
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
  var tiles = cfg.favs.slice(0, 12).map(function(f) {
    return '<a href="' + esc(f.u) + '"><b style="background:hsl(' + hue(hostOf(f.u)) + ',42%,38%)">' + esc((f.t || "?").charAt(0).toUpperCase()) + "</b><span>" + esc(f.t) + "</span></a>";
  }).join("");
  var map = { CLS: phones.length ? "on" : "", QR: q.svg, ADDR: q.addr, CODE: cfg.code, TILES: tiles, AD: cfg.ad ? "Reklam engelleyici a\xE7\u0131k" : "Reklam engelleyici kapal\u0131" };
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
    checkCast();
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
  stopCast();
  setPlaying(false);
  save();
  timers.forEach(function(t) {
    clearInterval(t);
    clearTimeout(t);
  });
  clearTimeout(saveT);
  clearInterval(sleepT);
  clearTimeout(offT);
  rc.close();
  if (conn) {
    if (scriptId) cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptId });
    cdp("Network.setBlockedURLs", { urls: [] });
    cdp("Network.setRequestInterception", { patterns: [] });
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
