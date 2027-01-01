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
      version: "4.3.0",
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
    module2.exports = "<!DOCTYPE html>\n<html lang=\"tr\"><head><meta charset=\"utf-8\"><title>TV Taray\u0131c\u0131</title>\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#0b0b0d\">\n<meta name=\"apple-mobile-web-app-capable\" content=\"yes\"><meta name=\"mobile-web-app-capable\" content=\"yes\"><meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black\">\n<style>\n:root{--bg:#0b0b0d;--s1:#17171b;--s2:#26262c;--mu:#a9a9b2;--ac:#f2b544}\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\nhtml{height:100%;background:var(--bg);overflow:hidden;overscroll-behavior:none}\nbody{position:fixed;left:0;right:0;top:0;height:100dvh;margin:0;display:flex;flex-direction:column;gap:8px;padding:calc(env(safe-area-inset-top) + 8px) 12px calc(env(safe-area-inset-bottom) + 8px);background:var(--bg);color:#fff;font:16px/1.3 system-ui,-apple-system,sans-serif}\nbody.kb{padding-bottom:8px}body.kb .hk{display:none}\n[hidden]{display:none!important}\nbutton,input{font:inherit;color:inherit;border:0;margin:0;padding:0;background:var(--s2);border-radius:12px;min-height:48px;min-width:0}\nbutton{touch-action:manipulation;user-select:none;-webkit-user-select:none;font-weight:600;font-size:15px}button:active{opacity:.55}button:focus-visible{outline:2px solid var(--ac)}\ninput{flex:1;padding:0 14px;outline:0}input:focus{box-shadow:0 0 0 2px var(--ac)}input::placeholder{color:var(--mu)}\nform,.r{display:flex;gap:8px;flex:none}.r button{flex:1}form button{flex:none;padding:0 16px}.pr{background:var(--ac);color:#111}\n#ti{flex:none;color:var(--mu);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 4px;min-height:17px}\n#t{flex:1;min-height:90px;display:flex;gap:8px}\n#pad,#bar{background:var(--s1);border-radius:18px;touch-action:none;user-select:none;-webkit-user-select:none;display:flex;align-items:center;justify-content:center;text-align:center;color:var(--mu);font-size:14px}\n#pad{flex:1}#bar{width:60px;flex:none;flex-direction:column;justify-content:space-between;padding:18px 0;font-size:22px}#bar span{writing-mode:vertical-rl;font-size:13px}\n#kt.on{box-shadow:0 0 0 2px var(--ac)}\n#ls{position:absolute;z-index:5;left:0;right:0;bottom:0;top:calc(env(safe-area-inset-top) + 64px);background:var(--bg);overflow-y:auto;-webkit-overflow-scrolling:touch;padding:4px 16px 24px}\n#ls h2{font-size:14px;color:var(--mu);margin:18px 0 4px}#ls .i{display:block;width:100%;text-align:left;background:none;border-radius:0;border-bottom:1px solid var(--s2);padding:10px 0;font-size:16px;overflow-wrap:anywhere}#ls small{display:block;color:var(--mu);font-weight:400}\n#ls p{color:var(--mu);font-size:14px;margin:20px 0 0}#ls .r{margin-top:20px;flex-wrap:wrap}#ls .r button{min-width:44%}\n#pop{flex:none;display:flex;gap:8px;align-items:center;font-size:14px}#pop span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#pop button{padding:0 14px}\n#toast{position:fixed;left:16px;right:16px;top:calc(env(safe-area-inset-top) + 72px);background:#fff;color:#111;border-radius:12px;padding:14px 16px;font-weight:600;display:none;z-index:9}\n#gate{position:fixed;inset:0;background:var(--bg);padding:18vh 24px;z-index:8;display:none}#gate h1{margin:0}#gate p{color:var(--mu);margin:8px 0 20px}\n</style></head><body>\n<form id=\"af\"><input id=\"u\" placeholder=\"Site adresi veya arama\" enterkeyhint=\"go\" autocapitalize=\"off\" autocorrect=\"off\" autocomplete=\"off\" spellcheck=\"false\"><button class=\"pr\" id=\"ab\">A\xE7</button><button type=\"button\" id=\"x\" hidden>Kapat</button></form>\n<div id=\"ti\">Ba\u011Flan\u0131yor</div>\n<div id=\"t\"><div id=\"pad\"><div>Kayd\u0131r: imle\xE7<br>Dokun: t\u0131kla<br>\u0130ki parmak: sayfay\u0131 kayd\u0131r</div></div><div id=\"bar\"><b>\u25B2</b><span>Kayd\u0131r</span><b>\u25BC</b></div></div>\n<div id=\"pop\" hidden><span></span><button class=\"pr\">A\xE7</button><button>Kapat</button></div>\n<div class=\"r hk\"><button data-a=\"-10\">\u221210 sn</button><button data-a=\"toggle\">Oynat / Durdur</button><button data-a=\"10\">+10 sn</button></div>\n<div class=\"r hk\"><button data-c=\"back\">Geri</button><button data-c=\"home\">Ana sayfa</button><button data-c=\"reload\">Yenile</button></div>\n<div class=\"r hk\"><button id=\"gm\">Oyunlar</button><button id=\"up\">G\xFCncelle</button></div>\n<form id=\"kf\"><input id=\"kt\" placeholder=\"Klavye: TV'ye yaz\" enterkeyhint=\"enter\" autocapitalize=\"off\" autocorrect=\"off\" autocomplete=\"off\" spellcheck=\"false\"><button type=\"button\" id=\"bs\" aria-label=\"Sil\">\u232B</button><button id=\"en\">Enter</button></form>\n<div id=\"ls\" hidden></div>\n<div id=\"gate\"><h1>Kodu girin</h1><p>Kod TV ekran\u0131nda yaz\u0131yor.</p><form id=\"gf\"><input id=\"g\" autocapitalize=\"off\" autocomplete=\"off\" autocorrect=\"off\"><button class=\"pr\">Ba\u011Flan</button></form></div>\n<div id=\"toast\" role=\"status\"></div>\n<script>\nconst $ = i => document.getElementById(i), all = q => document.querySelectorAll(q);\nconst get = k => { try { return localStorage[k] || ''; } catch (e) { return ''; } }, put = (k, v) => { try { localStorage[k] = v; } catch (e) {} };\nlet code = location.hash.slice(1) || get('code'), s = null, w = null, tt, denied = false;\nput('code', code); const keep = () => { try { history.replaceState(null, '', code ? '/#' + code : '/'); } catch (e) {} }; keep();\nconst send = o => { if (w && w.readyState === 1) w.send(JSON.stringify(o)); };\nfunction el(t, c, x) { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }\nfunction toast(t) { $('toast').textContent = t; $('toast').style.display = 'block'; clearTimeout(tt); tt = setTimeout(() => $('toast').style.display = 'none', 3000); }\nfunction gate(on) { $('gate').style.display = on ? 'block' : 'none'; }\nfunction open() {\n  if (w && w.readyState < 2) return;\n  const c = w = new WebSocket('ws://' + location.host + '/ws'); let first = true;\n  c.onopen = () => c.send(JSON.stringify(code ? { code } : { hello: 1 }));\n  if (!code) gate(true);\n  c.onmessage = e => {\n    const m = JSON.parse(e.data);\n    if (m.denied) { denied = true; code = ''; put('code', ''); toast('Kod yanl\u0131\u015F veya de\u011Fi\u015Fmi\u015F'); w = null; c.onclose = null; return open(); }\n    if (m.toast) toast(m.toast);\n    if (m.popup) popup(m.popup);\n    if (m.state) {\n      const p = s || {}; s = m.state;\n      if (p.ver && p.ver !== s.ver) return location.reload();\n      gate(false); if (first) { keep(); first = false; }\n      if (p.url !== s.url) { last = $('kt').value = ''; $('pop').hidden = true; }\n      if (s.typing && !p.typing) last = $('kt').value = '';\n      draw();\n    }\n  };\n  c.onclose = () => { if (w !== c) return; $('ti').textContent = 'TV ba\u011Flant\u0131s\u0131 yok, yeniden deneniyor'; if (!denied) setTimeout(open, 1500); };\n}\ndocument.addEventListener('visibilitychange', () => { if (!document.hidden && !denied) open(); });\nconst host = u => { try { return new URL(u).hostname.replace(/^www\\./, ''); } catch (e) { return ''; } };\nfunction draw() {\n  $('ti').textContent = !s.on ? 'TV\\'de TV Taray\u0131c\u0131\\'y\u0131 a\xE7\u0131n' : s.home ? 'Ana sayfa' : (s.loading ? 'Y\xFCkleniyor: ' : '') + (s.title || host(s.url));\n  $('kt').className = s.typing ? 'on' : ''; $('kt').placeholder = s.typing ? 'TV\\'deki kutuya yaz\u0131n' : 'Klavye: TV\\'ye yaz';\n}\n// Site yeni pencere a\xE7mak isterse TV'de tek pencere oldu\u011Fu i\xE7in size sorulur\nfunction popup(u) { const b = $('pop'); b.hidden = false; b.children[0].textContent = 'Yeni pencere: ' + host(u); b.children[1].onclick = () => { b.hidden = true; send({ c: 'go', u }); }; b.children[2].onclick = () => b.hidden = true; }\n\n// ---------- Adres ve ge\xE7mi\u015F ----------\nfunction menu(on) { $('ls').hidden = $('x').hidden = !on; $('ab').hidden = false; if (!on) return $('u').blur(); list(); }\nfunction list() {\n  const b = $('ls'), row = o => { const r = el('button', 'i', o.t); r.append(el('small', '', host(o.u))); r.onclick = () => go(o.u); return r; };\n  b.replaceChildren();\n  if (!s) return;\n  const r = el('div', 'r'), add = (t, f) => { const x = el('button', '', t); x.onclick = f; r.append(x); };\n  if (!s.home) add(s.fav ? 'Favoriden \xE7\u0131kar' : 'Favoriye ekle', () => { send({ c: 'fav' }); menu(false); });\n  add('Ge\xE7mi\u015Fi sil', () => { send({ c: 'clear' }); menu(false); });\n  if (s.favs.length) b.append(el('h2', '', 'Favoriler'), ...s.favs.map(row));\n  if (s.recent.length) b.append(el('h2', '', 'Son a\xE7\u0131lanlar'), ...s.recent.map(row));\n  b.append(r, el('p', '', 'S\xFCr\xFCm ' + s.ver));\n}\nfunction go(u) { send({ c: 'go', u }); $('u').value = ''; menu(false); }\n$('u').onfocus = () => menu(true); $('x').onclick = () => { $('u').value = ''; menu(false); };\n$('af').onsubmit = e => { e.preventDefault(); const u = $('u').value.trim(); if (u) go(u); };\nall('[data-c]').forEach(b => b.onclick = () => send({ c: b.dataset.c }));\n$('gm').onclick = () => s && s.on ? send({ c: 'game' }) : toast('\xD6nce TV\\'de TV Taray\u0131c\u0131\\'y\u0131 a\xE7\u0131n');\n$('up').onclick = () => { toast('Yeni s\xFCr\xFCm aran\u0131yor'); send({ c: 'update' }); };\nall('[data-a]').forEach(b => b.onclick = () => send({ c: 'media', a: b.dataset.a }));\n\n// ---------- Klavye: yazd\u0131k\xE7a TV'ye gider, d\xFCzeltmeler de aynen uygulan\u0131r ----------\nlet last = '', comp = false;\nfunction sync() {\n  const a = Array.from(last), b = Array.from($('kt').value); let i = 0;\n  while (i < a.length && i < b.length && a[i] === b[i]) i++;\n  if (a.length > i) send({ c: 'key', k: 'Backspace', n: a.length - i });\n  if (b.length > i) send({ c: 'text', s: b.slice(i).join('') });\n  last = $('kt').value;\n}\n$('kt').addEventListener('compositionstart', () => comp = true); $('kt').addEventListener('compositionend', () => { comp = false; sync(); });\n$('kt').addEventListener('input', () => { if (!comp) sync(); });\n$('kt').addEventListener('keydown', e => { if (e.key === 'Backspace' && !$('kt').value) send({ c: 'key', k: 'Backspace' }); });\n$('kf').onsubmit = e => { e.preventDefault(); sync(); send({ c: 'key', k: 'Enter' }); last = $('kt').value = ''; };\n$('bs').onclick = () => { if (last) { $('kt').value = Array.from($('kt').value).slice(0, -1).join(''); sync(); } else send({ c: 'key', k: 'Backspace' }); };\n// Telefon klavyesi a\xE7\u0131l\u0131nca dokunmatik alan g\xF6r\xFCn\xFCr kals\u0131n\nconst vv = window.visualViewport, fit = () => { if (!vv) return; const kb = innerHeight - vv.height > 120; document.body.classList.toggle('kb', kb); document.body.style.height = kb ? vv.height + 'px' : ''; document.body.style.top = kb ? vv.offsetTop + 'px' : ''; };\nif (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }\n$('gf').onsubmit = e => { e.preventDefault(); code = $('g').value.trim().toLowerCase(); put('code', code); denied = false; const o = w; w = null; if (o) o.close(); open(); };\n\n// ---------- Dokunmatik alan ve kayd\u0131rma: hareketler birle\u015Fir, saniyede en \xE7ok 30 kez gider ----------\nlet mx = 0, my = 0, sy = 0, mt = null, fling = 0;\nconst out = () => { mt = null; const x = Math.round(mx), y = Math.round(my), z = Math.round(sy); if (x || y) send({ c: 'move', x, y }); if (z) send({ c: 'scroll', y: z }); mx -= x; my -= y; sy -= z; };\nconst later = () => { if (!mt) mt = setTimeout(out, 33); };\nconst mid = t => [...t].reduce((a, x) => [a[0] + x.clientX / t.length, a[1] + x.clientY / t.length], [0, 0]);\n// Parmak h\u0131zl\u0131 \xE7ekilince sayfa biraz daha kayar, dokununca durur\nfunction glide(v) { cancelAnimationFrame(fling); let p = performance.now(); (function f(t) { const d = Math.min(50, Math.max(0, (t || p) - p)); p = t || p; sy += v * d; v *= Math.pow(.996, d); if (d) later(); if (Math.abs(v) > .1) fling = requestAnimationFrame(f); })(); }\nfunction touch(e, strip) {\n  let px, py, moved = 0, many = false, t0 = 0, v = 0, pt = 0;\n  e.addEventListener('touchstart', ev => { ev.preventDefault(); cancelAnimationFrame(fling); const t = ev.targetTouches; if (document.activeElement === $('u')) $('u').blur(); [px, py] = mid(t); if (t.length === 1) { moved = 0; many = false; t0 = Date.now(); } else many = true; v = 0; pt = ev.timeStamp; }, { passive: false });\n  e.addEventListener('touchmove', ev => {\n    ev.preventDefault(); const [x, y] = mid(ev.targetTouches), dx = x - px, dy = y - py, dt = Math.max(1, ev.timeStamp - pt); px = x; py = y; pt = ev.timeStamp; moved += Math.abs(dx) + Math.abs(dy);\n    if (strip || many) { sy -= dy * 4; v = v * .6 - dy * 4 / dt * .4; }\n    else { const k = 1.6 + Math.min(3.4, Math.hypot(dx, dy) / dt * 2.2); mx += dx * k; my += dy * k; }\n    later();\n  }, { passive: false });\n  e.addEventListener('touchend', ev => {\n    ev.preventDefault(); if (ev.targetTouches.length) { [px, py] = mid(ev.targetTouches); return; }\n    if (strip || many) { if (Math.abs(v) > .4 && ev.timeStamp - pt < 80) glide(v); } else if (moved < 10 && Date.now() - t0 < 600) { clearTimeout(mt); out(); send({ c: 'tap' }); }\n  }, { passive: false });\n}\ntouch($('pad'), false); touch($('bar'), true); open();\n</script></body></html>\n";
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
    var CARDS = require_kartlar().split("\n").filter(Boolean).map(function(l) {
      var i = l.indexOf(":");
      return { w: l.slice(0, i), no: l.slice(i + 1).split(",") };
    });
    var deck = [];
    module2.exports = function(hub) {
      var G = { phase: "lobi", clock: new hub.Clock() }, card = null, cardNo = 0, score, turns, team = 0, who = null, last, pass = 0, log;
      var secs = { k: "secs", t: "Tur s\xFCresi", u: " sn", l: [45, 60, 90], v: 60 }, rounds = { k: "rounds", t: "Tak\u0131m ba\u015F\u0131na tur", u: "", l: [3, 5, 8], v: 5 };
      G.opts = [secs, rounds];
      function members(t) {
        return hub.online().filter(function(p) {
          return p.team === t;
        });
      }
      function deal() {
        if (!deck.length) deck = hub.shuffle(CARDS.slice());
        card = deck.pop();
        cardNo++;
      }
      function next() {
        var all = hub.players.filter(function(p2) {
          return p2.team === team;
        }), i = all.indexOf(last[team]), k, p;
        for (k = 1; k <= all.length; k++) {
          p = all[(i + k) % all.length];
          if (hub.on(p)) {
            last[team] = p;
            return p;
          }
        }
        return null;
      }
      function ready() {
        G.clock.stop();
        G.phase = "sira";
        card = null;
        who = next();
      }
      function endTurn() {
        if (card) log.push({ w: card.w, r: "sure" });
        card = null;
        turns[team]++;
        if (turns[0] === turns[1] && turns[0] >= rounds.v && score[0] !== score[1]) {
          G.phase = "bitti";
          who = null;
        } else {
          team = 1 - team;
          ready();
        }
        hub.push();
      }
      function begin() {
        log = [];
        pass = 3;
        deal();
        G.phase = "tur";
        G.clock.run(secs.v * 1e3, endTurn);
      }
      function judge(r) {
        if (r === "pas") {
          if (!pass) return;
          pass--;
        } else score[team] += r === "dogru" ? 1 : -1;
        log.push({ w: card.w, r });
        deal();
      }
      function role(p) {
        return !who || G.phase === "lobi" || G.phase === "bitti" ? "" : p === who ? "anlatan" : p.team === team ? "tahmin" : "rakip";
      }
      G.reset = function() {
        who = null;
        card = null;
        log = [];
        score = [0, 0];
        turns = [0, 0];
        last = [null, null];
      };
      G.enter = function(p) {
        p.team = -1;
        p.team = members(0).length <= members(1).length ? 0 : 1;
      };
      G.need = function() {
        return members(0).length > 1 && members(1).length > 1 ? "" : "Her tak\u0131mda en az 2 ki\u015Fi olmal\u0131";
      };
      G.start = function() {
        G.reset();
        team = hub.rnd(2);
        ready();
      };
      G.ok = function() {
        if (G.phase !== "sira") return false;
        if (who && hub.on(who)) begin();
        else ready();
        return true;
      };
      G.skip = function() {
        if (G.phase === "sira") ready();
      };
      G.tag = function(p) {
        return { t: p.team, play: G.phase !== "lobi" && G.phase !== "bitti" && hub.on(p) };
      };
      G.view = function() {
        return { score, turns, rounds: rounds.v, team, who: who && who.name, pass, log, left: G.clock.left(), skip: G.phase === "sira" ? "Bu oyuncuyu atla" : "" };
      };
      G.mine = function(p) {
        var r = role(p);
        return { team: p.team, role: r, card: G.phase === "tur" && r && r !== "tahmin" ? card : null, cn: cardNo };
      };
      G.msg = function(p, m) {
        var live = G.phase === "tur" && m.no === cardNo;
        if (m.c === "team" && G.phase !== "tur" && p !== who) p.team = m.t === 1 ? 1 : 0;
        else if (m.c === "go" && G.phase === "sira" && p === who) begin();
        else if ((m.c === "dogru" || m.c === "pas") && live && p === who) judge(m.c);
        else if (m.c === "tabu" && live && p.team !== team) judge("tabu");
        else return false;
        return true;
      };
      G.reset();
      return G;
    };
  }
});

// src/sorular.txt
var require_sorular = __commonJS({
  "src/sorular.txt"(exports2, module2) {
    module2.exports = "T\xFCrkiye'nin ba\u015Fkenti neresidir?|Ankara|\u0130stanbul|\u0130zmir|Bursa\nT\xFCrkiye'nin y\xFCz \xF6l\xE7\xFCm\xFC en b\xFCy\xFCk ili hangisidir?|Konya|Ankara|Sivas|Erzurum\nT\xFCrkiye'nin en y\xFCksek da\u011F\u0131 hangisidir?|A\u011Fr\u0131 Da\u011F\u0131|Erciyes|Uluda\u011F|Ka\xE7kar Da\u011F\u0131\nT\xFCrkiye'nin en b\xFCy\xFCk g\xF6l\xFC hangisidir?|Van G\xF6l\xFC|Tuz G\xF6l\xFC|Bey\u015Fehir G\xF6l\xFC|\u0130znik G\xF6l\xFC\nCumhuriyet hangi y\u0131l ilan edildi?|1923|1920|1919|1938\nTBMM hangi y\u0131l a\xE7\u0131ld\u0131?|1920|1923|1919|1922\n\u0130stanbul hangi y\u0131l fethedildi?|1453|1071|1299|1517\nMalazgirt Sava\u015F\u0131 hangi y\u0131l yap\u0131ld\u0131?|1071|1176|1243|1453\n\u0130stiklal Mar\u015F\u0131'n\u0131n s\xF6zlerini kim yazd\u0131?|Mehmet Akif Ersoy|Nam\u0131k Kemal|Ziya G\xF6kalp|Yahya Kemal Beyatl\u0131\n\u0130stiklal Mar\u015F\u0131 ka\xE7 k\u0131tad\u0131r?|10|2|8|12\nAtat\xFCrk nerede do\u011Fdu?|Selanik|\u0130stanbul|Ankara|Manast\u0131r\nAtat\xFCrk Samsun'a hangi tarihte \xE7\u0131kt\u0131?|19 May\u0131s 1919|23 Nisan 1920|30 A\u011Fustos 1922|29 Ekim 1923\nMimar Sinan'\u0131n \"ustal\u0131k eserim\" dedi\u011Fi cami hangisidir?|Selimiye Camii|S\xFCleymaniye Camii|\u015Eehzade Camii|Sultanahmet Camii\nSelimiye Camii hangi ildedir?|Edirne|\u0130stanbul|Bursa|Konya\nOsmanl\u0131 Devleti'nin kurucusu kimdir?|Osman Bey|Orhan Bey|Ertu\u011Frul Gazi|I. Murad\nPeri bacalar\u0131yla \xFCnl\xFC G\xF6reme hangi ildedir?|Nev\u015Fehir|Kayseri|Aksaray|Ni\u011Fde\nNemrut Da\u011F\u0131'ndaki dev heykeller hangi ildedir?|Ad\u0131yaman|Malatya|\u015Eanl\u0131urfa|Diyarbak\u0131r\nG\xF6beklitepe hangi ildedir?|\u015Eanl\u0131urfa|Gaziantep|Mardin|Ad\u0131yaman\nS\xFCmela Manast\u0131r\u0131 hangi ildedir?|Trabzon|Rize|Artvin|Giresun\nEfes Antik Kenti hangi ildedir?|\u0130zmir|Ayd\u0131n|Mu\u011Fla|Denizli\nPamukkale hangi ildedir?|Denizli|Ayd\u0131n|Mu\u011Fla|U\u015Fak\n\u0130stanbul'un plaka kodu ka\xE7t\u0131r?|34|06|35|16\n\u0130zmir'in plaka kodu ka\xE7t\u0131r?|35|34|07|16\nHangi ilin kay\u0131s\u0131s\u0131 \xFCnl\xFCd\xFCr?|Malatya|Rize|Edirne|Sinop\nRize en \xE7ok hangi \xFCr\xFCnle tan\u0131n\u0131r?|\xC7ay|F\u0131nd\u0131k|Pamuk|Kay\u0131s\u0131\nT\xFCrkiye ka\xE7 co\u011Frafi b\xF6lgeye ayr\u0131l\u0131r?|7|5|8|9\nHangi ilimiz Akdeniz k\u0131y\u0131s\u0131ndad\u0131r?|Mersin|Samsun|Bal\u0131kesir|Tekirda\u011F\nK\u0131z\u0131l\u0131rmak hangi denize d\xF6k\xFCl\xFCr?|Karadeniz|Akdeniz|Ege Denizi|Marmara Denizi\n\xC7anakkale Bo\u011Faz\u0131 hangi iki denizi ba\u011Flar?|Ege ve Marmara|Karadeniz ve Marmara|Ege ve Akdeniz|Karadeniz ve Ege\nMevlana'n\u0131n t\xFCrbesi hangi ildedir?|Konya|Kayseri|Sivas|Bursa\nFransa'n\u0131n ba\u015Fkenti neresidir?|Paris|Lyon|Marsilya|Nice\nJaponya'n\u0131n ba\u015Fkenti neresidir?|Tokyo|Kyoto|Osaka|Seul\nAvustralya'n\u0131n ba\u015Fkenti neresidir?|Canberra|Sidney|Melbourne|Perth\nKanada'n\u0131n ba\u015Fkenti neresidir?|Ottawa|Toronto|Vancouver|Montreal\nBrezilya'n\u0131n ba\u015Fkenti neresidir?|Bras\xEDlia|Rio de Janeiro|S\xE3o Paulo|Salvador\n\u0130svi\xE7re'nin ba\u015Fkenti olarak kabul edilen \u015Fehir hangisidir?|Bern|Z\xFCrih|Cenevre|Basel\nM\u0131s\u0131r'\u0131n ba\u015Fkenti neresidir?|Kahire|\u0130skenderiye|Luksor|Tunus\nAzerbaycan'\u0131n ba\u015Fkenti neresidir?|Bak\xFC|Gence|Tiflis|Erivan\nY\xFCz \xF6l\xE7\xFCm\xFC en b\xFCy\xFCk \xFClke hangisidir?|Rusya|Kanada|\xC7in|ABD\nD\xFCnyan\u0131n en k\xFC\xE7\xFCk \xFClkesi hangisidir?|Vatikan|Monako|San Marino|Malta\nD\xFCnyan\u0131n en b\xFCy\xFCk okyanusu hangisidir?|B\xFCy\xFCk Okyanus|Atlas Okyanusu|Hint Okyanusu|Arktik Okyanusu\nD\xFCnyan\u0131n en y\xFCksek da\u011F\u0131 hangisidir?|Everest|K2|Kilimanjaro|Mont Blanc\nB\xFCy\xFCk Sahra \xC7\xF6l\xFC hangi k\u0131tadad\u0131r?|Afrika|Asya|Avustralya|G\xFCney Amerika\n\xC7izmeye benzeyen \xFClke hangisidir?|\u0130talya|Yunanistan|\u0130spanya|Portekiz\nEyfel Kulesi hangi \u015Fehirdedir?|Paris|Londra|Br\xFCksel|Roma\nKolezyum hangi \u015Fehirdedir?|Roma|Atina|Milano|Venedik\nTac Mahal hangi \xFClkededir?|Hindistan|Pakistan|\u0130ran|Banglade\u015F\nMachu Picchu hangi \xFClkededir?|Peru|Meksika|\u015Eili|Bolivya\nPetra Antik Kenti hangi \xFClkededir?|\xDCrd\xFCn|M\u0131s\u0131r|Suriye|L\xFCbnan\n\xD6zg\xFCrl\xFCk Heykeli'ni ABD'ye hangi \xFClke hediye etti?|Fransa|\u0130ngiltere|\u0130spanya|\u0130talya\nPiza Kulesi hangi \xF6zelli\u011Fiyle \xFCnl\xFCd\xFCr?|E\u011Fik olmas\u0131|\xC7ok renkli olmas\u0131|Camdan yap\u0131lmas\u0131|Suyun i\xE7inde olmas\u0131\nJaponya'n\u0131n para birimi nedir?|Yen|Won|Yuan|Baht\n\u0130ngiltere'nin para birimi nedir?|Sterlin|Euro|Dolar|Frank\nLaleleri ve yel de\u011Firmenleriyle \xFCnl\xFC \xFClke hangisidir?|Hollanda|Danimarka|Bel\xE7ika|\u0130sve\xE7\nBayra\u011F\u0131nda ak\xE7aa\u011Fa\xE7 yapra\u011F\u0131 olan \xFClke hangisidir?|Kanada|L\xFCbnan|Yeni Zelanda|\u0130rlanda\nG\xFCne\u015F sisteminde ka\xE7 gezegen vard\u0131r?|8|7|9|10\nG\xFCne\u015F'e en yak\u0131n gezegen hangisidir?|Merk\xFCr|Ven\xFCs|D\xFCnya|Mars\nG\xFCne\u015F sisteminin en b\xFCy\xFCk gezegeni hangisidir?|J\xFCpiter|Sat\xFCrn|Nept\xFCn|Uran\xFCs\n\"K\u0131z\u0131l Gezegen\" hangisidir?|Mars|Ven\xFCs|J\xFCpiter|Merk\xFCr\nAy'a ilk ayak basan insan kimdir?|Neil Armstrong|Yuri Gagarin|Buzz Aldrin|Michael Collins\nUzaya \xE7\u0131kan ilk insan kimdir?|Yuri Gagarin|Neil Armstrong|John Glenn|Alan Shepard\nAy'a ilk kez hangi y\u0131l ayak bas\u0131ld\u0131?|1969|1959|1972|1981\nSuyun kimyasal form\xFCl\xFC nedir?|H\u2082O|CO\u2082|O\u2082|NaCl\nSofra tuzunun kimyasal form\xFCl\xFC nedir?|NaCl|H\u2082O|KCl|CaCO\u2083\nAlt\u0131n\u0131n kimyasal simgesi nedir?|Au|Ag|Al|Fe\nDemirin kimyasal simgesi nedir?|Fe|De|Ag|F\nHavada en \xE7ok bulunan gaz hangisidir?|Azot|Oksijen|Karbondioksit|Hidrojen\nSu deniz seviyesinde ka\xE7 derecede kaynar?|100 \xB0C|90 \xB0C|80 \xB0C|120 \xB0C\nYeti\u015Fkin bir insanda normalde ka\xE7 kemik vard\u0131r?|206|186|256|306\nYeti\u015Fkin bir insanda yirmilik di\u015Flerle birlikte ka\xE7 di\u015F olur?|32|28|30|36\n\u0130nsan v\xFCcudunun en b\xFCy\xFCk organ\u0131 hangisidir?|Deri|Karaci\u011Fer|Akci\u011Fer|Beyin\nKan\u0131 v\xFCcuda pompalayan organ hangisidir?|Kalp|B\xF6brek|Karaci\u011Fer|Mide\n\u0130ns\xFClin hangi organda \xFCretilir?|Pankreas|Karaci\u011Fer|B\xF6brek|Dalak\nG\xFCne\u015F \u0131\u015F\u0131\u011F\u0131 ciltte hangi vitaminin \xFCretilmesini sa\u011Flar?|D vitamini|C vitamini|K vitamini|B12 vitamini\nPenisilini kim ke\u015Ffetti?|Alexander Fleming|Louis Pasteur|Marie Curie|Robert Koch\n\u0130zafiyet teorisi kime aittir?|Albert Einstein|Isaac Newton|Nikola Tesla|Galileo Galilei\nYer \xE7ekimiyle ilgili elma hik\xE2yesi kimle an\u0131l\u0131r?|Isaac Newton|Albert Einstein|Thomas Edison|Ar\u015Fimet\n\"Evreka!\" s\xF6z\xFCyle tan\u0131nan bilim insan\u0131 kimdir?|Ar\u015Fimet|Pisagor|\xD6klid|Aristo\nKimya alan\u0131nda Nobel \xD6d\xFCl\xFC alan T\xFCrk bilim insan\u0131 kimdir?|Aziz Sancar|Cahit Arf|Gazi Ya\u015Fargil|Oktay Sinano\u011Flu\nNobel Edebiyat \xD6d\xFCl\xFC alan T\xFCrk yazar kimdir?|Orhan Pamuk|Ya\u015Far Kemal|N\xE2z\u0131m Hikmet|Elif \u015Eafak\n10 liral\u0131k banknotun arkas\u0131nda hangi matematik\xE7i vard\u0131r?|Cahit Arf|Aziz Sancar|Ali Ku\u015F\xE7u|Harezmi\nKarada ya\u015Fayan en h\u0131zl\u0131 hayvan hangisidir?|\xC7ita|Aslan|At|Ceylan\nD\xFCnyan\u0131n en b\xFCy\xFCk hayvan\u0131 hangisidir?|Mavi balina|Fil|K\xF6pek bal\u0131\u011F\u0131|Z\xFCrafa\nD\xFCnyan\u0131n en uzun boylu hayvan\u0131 hangisidir?|Z\xFCrafa|Fil|Deve|At\nAhtapotun ka\xE7 kolu vard\u0131r?|8|6|10|12\nAhtapotun ka\xE7 kalbi vard\u0131r?|3|1|2|4\n\xD6r\xFCmce\u011Fin ka\xE7 baca\u011F\u0131 vard\u0131r?|8|6|10|12\nB\xF6ceklerin ka\xE7 baca\u011F\u0131 vard\u0131r?|6|8|4|10\nKanat \xE7\u0131rparak u\xE7abilen tek memeli hangisidir?|Yarasa|Sincap|Kirpi|Yunus\nHangi ku\u015F u\xE7amaz?|Deve ku\u015Fu|Leylek|Kartal|Mart\u0131\nPandalar en \xE7ok ne yer?|Bambu|Bal\u0131k|Muz|Kar\u0131nca\nAr\u0131lar bal yapmak i\xE7in \xE7i\xE7eklerden ne toplar?|Nektar|Re\xE7ine|Su|Toprak\nYavrusunu kesesinde ta\u015F\u0131yan hayvan hangisidir?|Kanguru|Sincap|Tav\u015Fan|Zebra\nPenguenler do\u011Fal olarak nerede ya\u015Famaz?|Kuzey Kutbu|Antarktika|G\xFCney Afrika|\u015Eili\nKelebek olmadan \xF6nceki evreye ne denir?|T\u0131rt\u0131l|Kurba\u011Fa yavrusu|Solucan|Civciv\nBir futbol tak\u0131m\u0131 sahaya ka\xE7 oyuncuyla \xE7\u0131kar?|11|10|9|12\nBir basketbol tak\u0131m\u0131 sahada ka\xE7 oyuncuyla oynar?|5|6|7|4\nBir voleybol tak\u0131m\u0131 sahada ka\xE7 oyuncuyla oynar?|6|5|7|8\nOlimpiyat bayra\u011F\u0131nda ka\xE7 halka vard\u0131r?|5|4|6|7\nNormal bir futbol ma\xE7\u0131 uzatmalar hari\xE7 ka\xE7 dakikad\u0131r?|90|80|100|120\nT\xFCrkiye 2002 D\xFCnya Kupas\u0131'nda ka\xE7\u0131nc\u0131 oldu?|\xDC\xE7\xFCnc\xFC|\u0130kinci|D\xF6rd\xFCnc\xFC|Be\u015Finci\nUEFA Kupas\u0131'n\u0131 2000 y\u0131l\u0131nda hangi T\xFCrk tak\u0131m\u0131 kazand\u0131?|Galatasaray|Fenerbah\xE7e|Be\u015Fikta\u015F|Trabzonspor\n\"Cep Herk\xFCl\xFC\" lakapl\u0131 haltercimiz kimdir?|Naim S\xFCleymano\u011Flu|Halil Mutlu|Hamza Yerlikaya|Taner Sa\u011F\u0131r\n2018 D\xFCnya Kupas\u0131'n\u0131 hangi \xFClke kazand\u0131?|Fransa|H\u0131rvatistan|Almanya|Brezilya\n2022 D\xFCnya Kupas\u0131'n\u0131 hangi \xFClke kazand\u0131?|Arjantin|Fransa|Fas|H\u0131rvatistan\nMaraton yakla\u015F\u0131k ka\xE7 kilometredir?|42|21|50|30\nSatran\xE7ta bir oyuncunun ka\xE7 piyonu vard\u0131r?|8|6|10|16\nSatran\xE7 tahtas\u0131nda ka\xE7 kare vard\u0131r?|64|32|48|100\nTavlada toplam ka\xE7 pul vard\u0131r?|30|24|15|32\nBir iskambil destesinde jokerler hari\xE7 ka\xE7 kart vard\u0131r?|52|48|54|50\nMona Lisa'y\u0131 kim yapt\u0131?|Leonardo da Vinci|Michelangelo|Pablo Picasso|Vincent van Gogh\n\"Y\u0131ld\u0131zl\u0131 Gece\" tablosunu kim yapt\u0131?|Vincent van Gogh|Claude Monet|Salvador Dal\xED|Pablo Picasso\n\"Kaplumba\u011Fa Terbiyecisi\" tablosu kime aittir?|Osman Hamdi Bey|\u0130brahim \xC7all\u0131|Abidin Dino|Hoca Ali R\u0131za\n\"Romeo ve Juliet\"i kim yazd\u0131?|William Shakespeare|Victor Hugo|Charles Dickens|Moli\xE8re\n\"Sefiller\" roman\u0131n\u0131 kim yazd\u0131?|Victor Hugo|\xC9mile Zola|Balzac|Alexandre Dumas\n\"Su\xE7 ve Ceza\" roman\u0131n\u0131 kim yazd\u0131?|Dostoyevski|Tolstoy|\xC7ehov|Gogol\n\"\u0130nce Memed\" roman\u0131n\u0131 kim yazd\u0131?|Ya\u015Far Kemal|Orhan Kemal|Kemal Tahir|Sabahattin Ali\n\"K\xFCrk Mantolu Madonna\"y\u0131 kim yazd\u0131?|Sabahattin Ali|Re\u015Fat Nuri G\xFCntekin|Peyami Safa|O\u011Fuz Atay\n\"\xC7al\u0131ku\u015Fu\" roman\u0131n\u0131 kim yazd\u0131?|Re\u015Fat Nuri G\xFCntekin|Halide Edib Ad\u0131var|Yakup Kadri Karaosmano\u011Flu|\xD6mer Seyfettin\n\"Tutunamayanlar\" roman\u0131n\u0131 kim yazd\u0131?|O\u011Fuz Atay|Yusuf At\u0131lgan|Ahmet Hamdi Tanp\u0131nar|Orhan Pamuk\n\"K\xFC\xE7\xFCk Prens\"in yazar\u0131 kimdir?|Antoine de Saint-Exup\xE9ry|Jules Verne|Lewis Carroll|Andersen\nHarry Potter serisini kim yazd\u0131?|J. K. Rowling|J. R. R. Tolkien|Agatha Christie|Stephen King\n\"Y\xFCz\xFCklerin Efendisi\"ni kim yazd\u0131?|J. R. R. Tolkien|J. K. Rowling|George R. R. Martin|C. S. Lewis\nSherlock Holmes'un yard\u0131mc\u0131s\u0131 kimdir?|Dr. Watson|Hercule Poirot|Moriarty|Robin\nK\xFClkedisi baloda neyini d\xFC\u015F\xFCr\xFCr?|Ayakkab\u0131s\u0131n\u0131|Tac\u0131n\u0131|Kolyesini|Eldivenini\nPamuk Prenses'in ka\xE7 c\xFCcesi vard\u0131r?|7|6|8|5\nKelo\u011Flan'\u0131n en belirgin \xF6zelli\u011Fi nedir?|Sa\xE7s\u0131z olmas\u0131|\xC7ok zengin olmas\u0131|U\xE7abilmesi|G\xF6r\xFCnmez olmas\u0131\n\"Hababam S\u0131n\u0131f\u0131\"nda Mahmut Hoca'n\u0131n lakab\u0131 nedir?|Kel Mahmut|Uzun Mahmut|Deli Mahmut|Sar\u0131 Mahmut\n\"Hababam S\u0131n\u0131f\u0131\"nda \u0130nek \u015Eaban'\u0131 kim canland\u0131rd\u0131?|Kemal Sunal|Tar\u0131k Akan|Halit Ak\xE7atepe|\u015Eener \u015Een\n\"G.O.R.A.\" filminde Arif'i kim canland\u0131r\u0131r?|Cem Y\u0131lmaz|\u015Eahan G\xF6kbakar|Ata Demirer|Y\u0131lmaz Erdo\u011Fan\nRecep \u0130vedik'i kim canland\u0131r\u0131r?|\u015Eahan G\xF6kbakar|Cem Y\u0131lmaz|Ata Demirer|Tolga \xC7evik\nTitanic filminde Jack'i kim oynar?|Leonardo DiCaprio|Brad Pitt|Tom Cruise|Johnny Depp\n\"Da\u011Flar Da\u011Flar\" \u015Fark\u0131s\u0131 kimindir?|Bar\u0131\u015F Man\xE7o|Cem Karaca|Erkin Koray|Fikret K\u0131z\u0131lok\nT\xFCrkiye Eurovision'u hangi \u015Fark\u0131c\u0131yla kazand\u0131?|Sertab Erener|Kenan Do\u011Fulu|\u015Eebnem Paker|Hadise\nT\xFCrkiye Eurovision'u hangi y\u0131l kazand\u0131?|2003|1997|2004|2010\n\"\u015E\u0131mar\u0131k\" \u015Fark\u0131s\u0131yla d\xFCnyada tan\u0131nan \u015Fark\u0131c\u0131m\u0131z kimdir?|Tarkan|Mustafa Sandal|Serdar Orta\xE7|Kenan Do\u011Fulu\n\"Thriller\" alb\xFCm\xFC kime aittir?|Michael Jackson|Elvis Presley|Madonna|Prince\nThe Beatles hangi \u015Fehirde kuruldu?|Liverpool|Londra|Manchester|Dublin\nStandart bir piyanoda ka\xE7 tu\u015F vard\u0131r?|88|76|66|96\nKemanda ka\xE7 tel vard\u0131r?|4|6|5|3\nBir y\u0131lda ka\xE7 hafta vard\u0131r?|52|48|50|56\nArt\u0131k y\u0131lda \u015Eubat ka\xE7 g\xFCn \xE7eker?|29|28|30|31\nBir d\xFCzine ka\xE7 tanedir?|12|10|24|6\nBir as\u0131r ka\xE7 y\u0131ld\u0131r?|100|10|50|1000\nBir saatte ka\xE7 saniye vard\u0131r?|3600|360|6000|1440\n\xDC\xE7genin i\xE7 a\xE7\u0131lar\u0131n\u0131n toplam\u0131 ka\xE7 derecedir?|180|360|90|270\nAlt\u0131genin ka\xE7 kenar\u0131 vard\u0131r?|6|5|8|7\n7 \xD7 8 ka\xE7 eder?|56|54|48|64\n144'\xFCn karek\xF6k\xFC ka\xE7t\u0131r?|12|14|11|13\nEn k\xFC\xE7\xFCk asal say\u0131 ka\xE7t\u0131r?|2|1|3|0\nRomen rakam\u0131yla L ka\xE7t\u0131r?|50|100|500|10\nRomen rakam\u0131yla C ka\xE7t\u0131r?|100|50|500|1000\nG\xF6kku\u015Fa\u011F\u0131nda ka\xE7 renk say\u0131l\u0131r?|7|6|5|8\nSar\u0131 ile mavi kar\u0131\u015F\u0131nca hangi renk olur?|Ye\u015Fil|Turuncu|Mor|Kahverengi\nK\u0131rm\u0131z\u0131 ile sar\u0131 kar\u0131\u015F\u0131nca hangi renk olur?|Turuncu|Mor|Ye\u015Fil|Pembe\nT\xFCrk alfabesinde ka\xE7 harf vard\u0131r?|29|28|26|31\nT\xFCrk alfabesinde ka\xE7 sesli harf vard\u0131r?|8|5|6|9\nHangi harf T\xFCrk alfabesinde yoktur?|W|J|\u011E|\xD6\nPizza hangi \xFClkenin mutfa\u011F\u0131yla \xF6zde\u015Fle\u015Fmi\u015Ftir?|\u0130talya|Fransa|ABD|\u0130spanya\nSu\u015Fi hangi \xFClkenin yeme\u011Fidir?|Japonya|\xC7in|Tayland|Kore\nHamsi en \xE7ok hangi denizimizle an\u0131l\u0131r?|Karadeniz|Akdeniz|Ege|Marmara\n\u0130skender kebap hangi ille an\u0131l\u0131r?|Bursa|Adana|Gaziantep|Erzurum\nCa\u011F kebab\u0131 hangi ille an\u0131l\u0131r?|Erzurum|Adana|Bursa|Urfa\nHumusun ana malzemesi nedir?|Nohut|Mercimek|Fasulye|Bezelye\n\xC7ikolatan\u0131n ana malzemesi nedir?|Kakao|Ke\xE7iboynuzu|Kahve|F\u0131nd\u0131k\nGuacamole neyle yap\u0131l\u0131r?|Avokado|Bezelye|Ispanak|Kabak\nTelefonu icat eden ki\u015Fi olarak kim bilinir?|Alexander Graham Bell|Thomas Edison|Guglielmo Marconi|Samuel Morse\nApple'\u0131n kurucular\u0131ndan biri kimdir?|Steve Jobs|Bill Gates|Elon Musk|Jeff Bezos\nMicrosoft'un kurucular\u0131ndan biri kimdir?|Bill Gates|Steve Jobs|Mark Zuckerberg|Larry Page\nKlavyede ilk harf s\u0131ras\u0131 QWERTY olan d\xFCzene ne denir?|Q klavye|F klavye|D klavye|A klavye\nMatbaay\u0131 Avrupa'da geli\u015Ftiren ki\u015Fi kimdir?|Gutenberg|Galileo|Kopernik|Kolomb\nAmerika k\u0131tas\u0131na 1492'de ula\u015Fan denizci kimdir?|Kristof Kolomb|Macellan|Vasco da Gama|James Cook\n\u0130kinci D\xFCnya Sava\u015F\u0131 hangi y\u0131l sona erdi?|1945|1939|1918|1950\nBirinci D\xFCnya Sava\u015F\u0131 hangi y\u0131l ba\u015Flad\u0131?|1914|1918|1939|1905\nBerlin Duvar\u0131 hangi y\u0131l y\u0131k\u0131ld\u0131?|1989|1991|1979|1961\nTruva Sava\u015F\u0131'nda askerler neyin i\xE7ine sakland\u0131?|Tahta at\u0131n|Geminin|F\u0131\xE7\u0131n\u0131n|Heykelin\nM\u0131s\u0131r'daki \xFCnl\xFC firavun mezarlar\u0131na ne denir?|Piramit|Zigurat|Katedral|Obelisk\nYunan mitolojisinde ba\u015F tanr\u0131 kimdir?|Zeus|Poseidon|Hades|Apollon\n";
  }
});

// src/bilgi.js
var require_bilgi = __commonJS({
  "src/bilgi.js"(exports2, module2) {
    var QS = require_sorular().split("\n").filter(Boolean).map(function(l) {
      return l.split("|");
    });
    var deck = [];
    var TIME = 2e4;
    module2.exports = function(hub) {
      var G = { phase: "lobi", clock: new hub.Clock() }, count = { k: "count", t: "Soru say\u0131s\u0131", u: "", l: [10, 15, 20], v: 10 }, idx, q, ans, pts;
      G.opts = [count];
      function shown() {
        return G.phase === "cevap" || G.phase === "ara" && G.prev === "cevap";
      }
      function next() {
        idx++;
        if (idx >= count.v) {
          G.phase = "bitti";
          q = null;
          return hub.push();
        }
        if (!deck.length) deck = hub.shuffle(QS.slice());
        var r = deck.pop(), a = hub.shuffle(r.slice(1));
        q = { s: r[0], a, ok: a.indexOf(r[1]) };
        ans = {};
        G.phase = "soru";
        G.clock.run(TIME, reveal);
        hub.push();
      }
      function reveal() {
        G.phase = "cevap";
        Object.keys(ans).forEach(function(id) {
          if (ans[id].i === q.ok) pts[id] = (pts[id] || 0) + ans[id].w;
        });
        G.clock.run(7e3, next);
        hub.push();
      }
      G.reset = function() {
        idx = -1;
        q = null;
        ans = {};
        pts = {};
      };
      G.enter = function() {
      };
      G.need = function() {
        return hub.online().length ? "" : "En az 1 ki\u015Fi gerekir";
      };
      G.start = function() {
        G.reset();
        next();
      };
      G.skip = function() {
        if (G.phase === "soru") reveal();
        else if (G.phase === "cevap") next();
      };
      G.tag = function(p) {
        return { s: pts[p.id] || 0, play: !!pts[p.id], done: G.phase === "soru" && !!ans[p.id] };
      };
      G.view = function() {
        var n = [0, 0, 0, 0];
        if (shown()) Object.keys(ans).forEach(function(k) {
          n[ans[k].i]++;
        });
        return { idx, count: count.v, left: G.clock.left(), q: q && q.s, a: q && q.a, right: shown() ? q.ok : -1, votes: shown() ? n : null, skip: G.phase === "soru" ? "Cevab\u0131 g\xF6ster" : G.phase === "cevap" ? "Sonraki soru" : "" };
      };
      G.mine = function(p) {
        var a = ans[p.id];
        return { pick: a ? a.i : -1, gain: shown() && a && a.i === q.ok ? a.w : 0, s: pts[p.id] || 0 };
      };
      G.msg = function(p, m) {
        if (m.c !== "cevap" || G.phase !== "soru" || m.q !== idx || ans[p.id] || [0, 1, 2, 3].indexOf(m.n) < 0) return false;
        ans[p.id] = { i: m.n, w: 500 + Math.round(500 * G.clock.left() / TIME) };
        if (hub.online().every(function(x) {
          return ans[x.id];
        })) reveal();
        return true;
      };
      G.reset();
      return G;
    };
  }
});

// src/cizim.txt
var require_cizim = __commonJS({
  "src/cizim.txt"(exports2, module2) {
    module2.exports = "kedi\nk\xF6pek\nbal\u0131k\nfil\nz\xFCrafa\nkaplumba\u011Fa\ny\u0131lan\nkelebek\nar\u0131\n\xF6r\xFCmcek\ntav\u015Fan\npenguen\nat\ninek\nkoyun\nhoroz\n\xF6rdek\ntimsah\naslan\nmaymun\nahtapot\nk\xF6pek bal\u0131\u011F\u0131\nsalyangoz\nkurba\u011Fa\nyarasa\nbayku\u015F\ndeve\nkirpi\ndinozor\nejderha\nev\nokul\nhastane\ncami\nk\xF6pr\xFC\nkale\n\xE7ad\u0131r\nfener\nyel de\u011Firmeni\npiramit\napartman\nmerdiven\nkap\u0131\npencere\nbaca\nasans\xF6r\naraba\nu\xE7ak\ngemi\nbisiklet\ntren\nhelikopter\nroket\nkamyon\notob\xFCs\ntrakt\xF6r\nbalon\npara\u015F\xFCt\ndenizalt\u0131\nmotosiklet\nkaykay\nelma\nmuz\nkarpuz\n\xE7ilek\n\xFCz\xFCm\nlimon\nhavu\xE7\nm\u0131s\u0131r\nmantar\nso\u011Fan\nbiber\nananas\nkiraz\npatl\u0131can\npizza\nhamburger\ndondurma\npasta\nsimit\n\xE7ay\nyumurta\npeynir\nbaklava\nd\xF6ner\nlahmacun\nmakarna\nsandvi\xE7\nkurabiye\n\u015Feker\ng\xFCne\u015F\nay\ny\u0131ld\u0131z\nbulut\nya\u011Fmur\ng\xF6kku\u015Fa\u011F\u0131\n\u015Fim\u015Fek\nda\u011F\nada\nvolkan\n\u015Felale\na\u011Fa\xE7\n\xE7i\xE7ek\nkakt\xFCs\nyaprak\ndeniz\nkar\ng\xF6zl\xFCk\n\u015Fapka\n\u015Femsiye\nayakkab\u0131\n\xE7orap\neldiven\nkravat\npantolon\ng\xF6mlek\natk\u0131\nta\xE7\ny\xFCz\xFCk\nkolye\n\xE7anta\nkemer\nmasa\nsandalye\nyatak\nlamba\nsaat\ntelefon\ntelevizyon\nbilgisayar\nbuzdolab\u0131\n\xFCt\xFC\ns\xFCp\xFCrge\nmakas\nanahtar\nkilit\n\xE7eki\xE7\ntornavida\nmum\nkitap\nkalem\nsilgi\nka\u015F\u0131k\n\xE7atal\nb\u0131\xE7ak\nbardak\ntencere\n\xE7aydanl\u0131k\nayna\ntarak\nyast\u0131k\nbattaniye\ndavul\ngitar\npiyano\nkeman\nzil\nmikrofon\nkamera\nkumanda\nrobot\ntop\nu\xE7urtma\nsatran\xE7\nzar\nolta\nhalat\ntrambolin\nsal\u0131ncak\nkayd\u0131rak\ndoktor\na\u015F\xE7\u0131\nitfaiyeci\nkorsan\npalya\xE7o\nkral\nprenses\nastronot\nsihirbaz\nhayalet\nvampir\nmumya\ncad\u0131\n\u015F\xF6valye\ndeniz k\u0131z\u0131\nuzayl\u0131\nkalp\ng\xF6z\nburun\nkulak\nel\nayak\ndi\u015F\nb\u0131y\u0131k\nsakal\niskelet\nbeyin\nkardan adam\nhediye\nbayrak\nharita\nhazine\npusula\nd\xFCrb\xFCn\nbomba\nm\u0131knat\u0131s\npil\nampul\nf\u0131\xE7\u0131\nkova\nk\xFCrek\n\xE7apa\nbavul\nmektup\nzarf\nd\xFC\u011F\xFCn\nbebek\nemzik\ndo\u011Fum g\xFCn\xFC\n\xE7\xF6p kutusu\ntrafik \u0131\u015F\u0131\u011F\u0131\ndi\u015F f\u0131r\xE7as\u0131\n";
  }
});

// src/metin.js
var require_metin = __commonJS({
  "src/metin.js"(exports2) {
    var MAP = { "\u0131": "i", "\xE7": "c", "\u015F": "s", "\u011F": "g", "\xFC": "u", "\xF6": "o", "\xE2": "a", "\xEE": "i", "\xFB": "u" };
    exports2.norm = function(s) {
      return s.replace(/İ/g, "i").replace(/I/g, "\u0131").toLowerCase().replace(/[ıçşğüöâîû]/g, function(c) {
        return MAP[c];
      }).replace(/[^a-z0-9]/g, "");
    };
    exports2.upper = function(s) {
      return s.replace(/i/g, "\u0130").replace(/ı/g, "I").toUpperCase();
    };
    exports2.clean = function(s, n) {
      return String(s || "").replace(/\s+/g, " ").trim().slice(0, n);
    };
    exports2.near = function(a, b) {
      if (Math.abs(a.length - b.length) > 1) return false;
      var i = 0, j = a.length, k = b.length;
      while (i < j && i < k && a[i] === b[i]) i++;
      while (j > i && k > i && a[j - 1] === b[k - 1]) {
        j--;
        k--;
      }
      return j - i < 2 && k - i < 2;
    };
    exports2.lines = function(s) {
      return s.split("\n").filter(Boolean);
    };
  }
});

// src/ciz.js
var require_ciz = __commonJS({
  "src/ciz.js"(exports2, module2) {
    var WORDS = require_cizim().split("\n").filter(Boolean);
    var metin = require_metin();
    var norm = metin.norm;
    var near = metin.near;
    var deck = [];
    module2.exports = function(hub) {
      var G = { phase: "lobi", clock: new hub.Clock() }, turnsO = { k: "turns", t: "Ki\u015Fi ba\u015F\u0131 \xE7izim", u: "", l: [1, 2, 3], v: 1 }, secs = { k: "secs", t: "\xC7izim s\xFCresi", u: " sn", l: [60, 80, 100], v: 80 };
      var queue, who, word, choice, known, hint, step, pts, log, close, ink, size;
      G.opts = [turnsO, secs];
      function unit() {
        return secs.v * 250;
      }
      function left() {
        return G.clock.left() + (G.phase === "ciz" || G.phase === "ara" && G.prev === "ciz" ? (step === 0 ? 2 : step === 1 ? 1 : 0) * unit() : 0);
      }
      function wipe() {
        ink = [];
        size = 0;
        hub.raw(G.tv());
      }
      function next() {
        do {
          who = queue.shift();
        } while (who && !hub.on(who));
        known = {};
        hint = [];
        log = [];
        close = {};
        word = "";
        wipe();
        if (!who) {
          G.phase = "bitti";
          return hub.push();
        }
        choice = [];
        while (choice.length < 3) {
          if (!deck.length) deck = hub.shuffle(WORDS.slice());
          var w = deck.pop();
          if (choice.indexOf(w) < 0) choice.push(w);
        }
        G.phase = "sec";
        G.clock.run(15e3, function() {
          begin(0);
        });
        hub.push();
      }
      function begin(i) {
        word = choice[i];
        G.phase = "ciz";
        step = 0;
        G.clock.run(unit() * 2, tip);
        hub.push();
      }
      function tip() {
        step++;
        if (step > 2) return end();
        var free = word.split("").map(function(c, i) {
          return i;
        }).filter(function(i) {
          return word[i] !== " " && hint.indexOf(i) < 0;
        });
        if (free.length > 2) hint.push(free[hub.rnd(free.length)]);
        G.clock.run(unit(), tip);
        hub.push();
      }
      function end() {
        G.phase = "son";
        G.clock.run(6e3, next);
        hub.push();
      }
      function mask() {
        return word.split("").map(function(c, i) {
          return c === " " ? " " : hint.indexOf(i) >= 0 ? c : "_";
        }).join("");
      }
      function show() {
        return G.phase === "son" || G.phase === "ara" && G.prev === "son";
      }
      G.reset = function() {
        queue = [];
        who = null;
        word = "";
        choice = [];
        known = {};
        hint = [];
        step = 0;
        pts = {};
        log = [];
        close = {};
        ink = [];
        size = 0;
      };
      G.enter = function(p) {
        if (G.phase !== "lobi" && G.phase !== "bitti") queue.push(p);
      };
      G.need = function() {
        return hub.online().length > 1 ? "" : "En az 2 ki\u015Fi gerekir, 3 ve \xFCst\xFC daha iyi";
      };
      G.start = function() {
        G.reset();
        var o = hub.shuffle(hub.online()), i;
        for (i = 0; i < turnsO.v; i++) queue = queue.concat(o);
        next();
      };
      G.skip = function() {
        if (G.phase === "sec") next();
        else if (G.phase === "ciz") end();
        else if (G.phase === "son") next();
      };
      G.tv = function() {
        return { ink };
      };
      G.back = function(p) {
        if (p === who) hub.raw({ ink }, p);
      };
      G.tag = function(p) {
        return { s: pts[p.id] || 0, play: !!pts[p.id], done: !!known[p.id] };
      };
      G.view = function() {
        return { who: who && who.name, left: left(), word: show() ? word : word && mask(), log: log.slice(-9), remain: queue.filter(hub.on).length, skip: G.phase === "sec" ? "Bu \xE7izeni atla" : G.phase === "ciz" ? "Bu turu bitir" : "" };
      };
      G.mine = function(p) {
        return { draw: p === who, word: p === who ? word : "", choice: p === who && G.phase === "sec" ? choice : null, knew: !!known[p.id], close: close[p.id] || "", s: pts[p.id] || 0 };
      };
      G.msg = function(p, m) {
        var t, a, b, ok;
        if (m.c === "sec" && G.phase === "sec" && p === who && [0, 1, 2].indexOf(m.n) >= 0) {
          begin(m.n);
          return true;
        }
        if (G.phase !== "ciz") return false;
        if (p === who) {
          if (m.c === "ink" && Array.isArray(m.s) && m.s.length > 3 && m.s.length < 400 && size < 3e4 && m.s.every(function(x) {
            return typeof x === "number" && x >= 0 && x <= 1e3;
          })) {
            a = m.s.map(Math.round);
            size += a.length;
            if (m.k && ink.length) ink[ink.length - 1] = ink[ink.length - 1].concat(a.slice(2));
            else ink.push(a);
            hub.raw({ line: a, k: !!m.k });
          } else if (m.c === "undo") {
            a = ink.pop();
            if (a) size -= a.length;
            hub.raw(G.tv());
            hub.raw(G.tv(), p);
          } else if (m.c === "wipe") {
            wipe();
            hub.raw(G.tv(), p);
          }
          return false;
        }
        if (m.c !== "tahmin" || known[p.id]) return false;
        t = String(m.t || "").replace(/\s+/g, " ").trim().slice(0, 30);
        a = norm(t);
        b = norm(word);
        if (!a) return false;
        close[p.id] = "";
        if (a === b) {
          ok = known[p.id] = 50 + Math.round(50 * left() / (secs.v * 1e3));
          pts[p.id] = (pts[p.id] || 0) + ok;
          pts[who.id] = (pts[who.id] || 0) + 25;
          log.push({ n: p.name, ok });
          if (hub.online().every(function(x) {
            return x === who || known[x.id];
          })) end();
        } else if (b.length > 2 && (near(a, b) || a.indexOf(b) >= 0)) close[p.id] = t;
        else log.push({ n: p.name, t });
        return true;
      };
      G.reset();
      return G;
    };
  }
});

// src/yerler.txt
var require_yerler = __commonJS({
  "src/yerler.txt"(exports2, module2) {
    module2.exports = "Hastane\nOkul\nPlaj\nU\xE7ak\nD\xFC\u011F\xFCn salonu\nHamam\nKahvehane\nBerber\nStadyum\nSinema\nRestoran\nCami\nOtel\nPazar yeri\nK\xFCt\xFCphane\nGemi\nTren\nPolis karakolu\nHayvanat bah\xE7esi\nLunapark\nSpor salonu\nBanka\nDenizalt\u0131\nUzay istasyonu\nAsker\xEE k\u0131\u015Fla\nSirk\nM\xFCze\nKamp alan\u0131\nBenzin istasyonu\nS\xFCpermarket\n";
  }
});

// src/casus.js
var require_casus = __commonJS({
  "src/casus.js"(exports2, module2) {
    var PLACES = require_yerler().split("\n").filter(Boolean);
    var deck = [];
    module2.exports = function(hub) {
      var G = { phase: "lobi", clock: new hub.Clock() }, mins = { k: "mins", t: "S\xFCre", u: " dk", l: [4, 6, 8], v: 6 }, team, spy, place, first, votes, pts = {}, res;
      G.opts = [mins];
      function here() {
        return team.filter(hub.on);
      }
      function vote() {
        G.phase = "oy";
        votes = {};
        G.clock.run(6e4, count);
        hub.push();
      }
      function finish(win, why) {
        G.clock.stop();
        G.phase = "bitti";
        if (win) pts[spy.id] = (pts[spy.id] || 0) + 2;
        else team.forEach(function(p) {
          if (p !== spy) pts[p.id] = (pts[p.id] || 0) + 1;
        });
        res = { spy: spy.name, place, win, why };
        hub.push();
      }
      function count() {
        var n = {}, top = 0, best;
        Object.keys(votes).forEach(function(k) {
          n[votes[k]] = (n[votes[k]] || 0) + 1;
          top = Math.max(top, n[votes[k]]);
        });
        best = Object.keys(n).filter(function(k) {
          return n[k] === top;
        });
        if (best.length === 1 && Number(best[0]) === spy.no) finish(false, "Casus oylamada yakaland\u0131");
        else finish(true, best.length === 1 ? "Yanl\u0131\u015F ki\u015Fi se\xE7ildi" : "Oylar tek ki\u015Fide toplanmad\u0131");
      }
      G.reset = function() {
        team = [];
        spy = null;
        place = "";
        votes = {};
        res = null;
        first = null;
      };
      G.enter = function() {
      };
      G.need = function() {
        return hub.online().length > 2 ? "" : "En az 3 ki\u015Fi gerekir, 4 ve \xFCst\xFC daha iyi";
      };
      G.start = function() {
        G.reset();
        team = hub.online();
        spy = team[hub.rnd(team.length)];
        first = team[hub.rnd(team.length)];
        if (!deck.length) deck = hub.shuffle(PLACES.slice());
        place = deck.pop();
        G.phase = "oyun";
        G.clock.run(mins.v * 6e4, vote);
      };
      G.skip = function() {
        if (G.phase === "oyun") vote();
        else if (G.phase === "oy") count();
      };
      G.tag = function(p) {
        var inn = team.indexOf(p) >= 0;
        return { s: pts[p.id] || 0, in: inn, play: inn && G.phase !== "bitti", done: G.phase === "oy" && !!votes[p.id] };
      };
      G.view = function() {
        return { left: G.clock.left(), places: PLACES, first: first && first.name, res, skip: G.phase === "oyun" ? "Oylamaya ge\xE7" : G.phase === "oy" ? "Oylamay\u0131 bitir" : "" };
      };
      G.mine = function(p) {
        var inn = team.indexOf(p) >= 0 && G.phase !== "bitti";
        return { in: inn, spy: inn && p === spy, place: inn && p !== spy ? place : "", vote: votes[p.id] || 0 };
      };
      G.msg = function(p, m) {
        if (m.c === "yer" && p === spy && (G.phase === "oyun" || G.phase === "oy") && PLACES[m.n]) {
          finish(PLACES[m.n] === place, PLACES[m.n] === place ? "Casus yeri bildi" : "Casus yeri yanl\u0131\u015F bildi: " + PLACES[m.n]);
          return true;
        }
        if (m.c === "oy" && G.phase === "oy" && team.indexOf(p) >= 0 && m.n !== p.no && team.some(function(x) {
          return x.no === m.n;
        })) {
          votes[p.id] = m.n;
          if (here().every(function(x) {
            return votes[x.id];
          })) count();
          return true;
        }
        return false;
      };
      G.reset();
      return G;
    };
  }
});

// src/tombala.js
var require_tombala = __commonJS({
  "src/tombala.js"(exports2, module2) {
    function range(a, b) {
      var o = [];
      for (; a <= b; a++) o.push(a);
      return o;
    }
    module2.exports = function(hub) {
      var shuffle = hub.shuffle;
      function makeCard() {
        for (; ; ) {
          var rows = [0, 1, 2].map(function() {
            return shuffle(range(0, 8)).slice(0, 5);
          }), cols = range(0, 8).map(function(c) {
            return [0, 1, 2].filter(function(r) {
              return rows[r].indexOf(c) >= 0;
            });
          });
          if (cols.some(function(c) {
            return !c.length;
          })) continue;
          var card = [[], [], []];
          cols.forEach(function(rs, c) {
            var nums = shuffle(range(c ? c * 10 : 1, c === 8 ? 90 : c * 10 + 9)).slice(0, rs.length).sort(function(a, b) {
              return a - b;
            });
            [0, 1, 2].forEach(function(r) {
              card[r][c] = 0;
            });
            rs.forEach(function(r, i) {
              card[r][c] = nums[i];
            });
          });
          return card;
        }
      }
      var G = { phase: "lobi", clock: new hub.Clock() }, speed = { k: "speed", t: "Ka\xE7 saniyede bir say\u0131 \xE7ekilsin?", u: " sn", l: [4, 6, 8, 11], v: 6 }, bag, drawn, won;
      G.opts = [speed];
      function deal(p) {
        var t = p.tom;
        t.cards = range(1, t.count).map(makeCard);
        t.marks = {};
      }
      function rowsDone(t) {
        return Math.max.apply(null, t.cards.map(function(c) {
          return c.filter(function(r) {
            return r.every(function(n) {
              return !n || t.marks[n];
            });
          }).length;
        }));
      }
      function left(t) {
        return Math.min.apply(null, t.cards.map(function(c) {
          return c.reduce(function(s, r) {
            return s + r.filter(function(n) {
              return n && drawn.indexOf(n) < 0;
            }).length;
          }, 0);
        }));
      }
      function draw() {
        if (won[2] || !bag.length) {
          G.phase = "bitti";
          return hub.push();
        }
        var n = bag.pop();
        drawn.push(n);
        G.clock.run(speed.v * 1e3, draw);
        hub.players.forEach(function(p) {
          if (p.tom.play && p.tom.auto) mark(p, n);
        });
        hub.push();
      }
      function mark(p, n) {
        var t = p.tom, done, i;
        if (G.phase !== "oyun" || !t.play || drawn.indexOf(n) < 0 || t.marks[n]) return;
        if (!t.cards.some(function(c) {
          return c.some(function(r) {
            return r.indexOf(n) >= 0;
          });
        })) return;
        t.marks[n] = 1;
        done = rowsDone(t);
        for (i = 0; i < done; i++) {
          if (won[i] && won[i].at !== drawn.length) continue;
          if (!won[i]) won[i] = { at: drawn.length, ids: [], names: [] };
          if (won[i].ids.indexOf(p.id) < 0) {
            won[i].ids.push(p.id);
            won[i].names.push(p.name);
            G.clock.run(8e3, draw);
          }
        }
      }
      G.reset = function() {
        drawn = [];
        won = [null, null, null];
        bag = [];
        hub.players.forEach(function(p) {
          if (p.tom) {
            p.tom.play = false;
            deal(p);
          }
        });
      };
      G.enter = function(p) {
        if (!p.tom) p.tom = { count: 1, auto: false };
        p.tom.play = false;
        deal(p);
      };
      G.need = function() {
        return hub.online().length ? "" : "En az 1 ki\u015Fi gerekir";
      };
      G.start = function() {
        drawn = [];
        won = [null, null, null];
        bag = shuffle(range(1, 90));
        hub.players.forEach(function(p) {
          p.tom.play = true;
          p.tom.marks = {};
        });
        G.phase = "oyun";
        G.clock.run(4e3, draw);
      };
      G.tag = function(p) {
        return { play: p.tom.play, kal: p.tom.play && G.phase !== "lobi" ? left(p.tom) : 15 };
      };
      G.view = function() {
        return { drawn, left: G.clock.left(), won: won.map(function(w) {
          return w && w.names;
        }), fresh: won.map(function(w) {
          return !!w && w.at === drawn.length;
        }) };
      };
      G.mine = function(p) {
        var t = p.tom;
        return { cards: t.cards, marks: Object.keys(t.marks).map(Number), auto: t.auto, count: t.count, play: t.play };
      };
      G.msg = function(p, m) {
        var t = p.tom;
        if (m.c === "mark") mark(p, Number(m.n));
        else if (m.c === "auto") {
          t.auto = m.on === true;
          if (t.auto) drawn.forEach(function(n) {
            mark(p, n);
          });
        } else if (m.c === "cards" && !t.play) {
          t.count = Math.max(1, Math.min(3, Math.round(Number(m.n)) || 1));
          deal(p);
        } else return false;
        return true;
      };
      G.card = makeCard;
      G.reset();
      return G;
    };
  }
});

// src/yakin.txt
var require_yakin = __commonJS({
  "src/yakin.txt"(exports2, module2) {
    module2.exports = "Galata Kulesi yerden ka\xE7 metre y\xFCksekliktedir?|63|metre\nEyfel Kulesi anteniyle birlikte ka\xE7 metredir?|330|metre\nEverest Da\u011F\u0131 ka\xE7 metredir?|8849|metre\nA\u011Fr\u0131 Da\u011F\u0131 ka\xE7 metredir?|5137|metre\nUluda\u011F ka\xE7 metredir?|2543|metre\nBurj Khalifa ka\xE7 metredir?|828|metre\nKeops Piramidi ilk yap\u0131ld\u0131\u011F\u0131nda yakla\u015F\u0131k ka\xE7 metreydi?|146|metre\n\xD6zg\xFCrl\xFCk Heykeli kaidesiyle birlikte ka\xE7 metredir?|93|metre\nVan G\xF6l\xFC'n\xFCn y\xFCz \xF6l\xE7\xFCm\xFC ka\xE7 kilometrekaredir?|3713|km\xB2\nNil Nehri yakla\u015F\u0131k ka\xE7 kilometredir?|6650|km\nK\u0131z\u0131l\u0131rmak ka\xE7 kilometredir?|1355|km\n\xC7in Seddi b\xFCt\xFCn kollar\u0131yla ka\xE7 kilometre \xF6l\xE7\xFCld\xFC?|21196|km\n1915 \xC7anakkale K\xF6pr\xFCs\xFC'n\xFCn orta a\xE7\u0131kl\u0131\u011F\u0131 ka\xE7 metredir?|2023|metre\n\u0130stanbul'daki ilk Bo\u011Faz k\xF6pr\xFCs\xFC hangi y\u0131l a\xE7\u0131ld\u0131?|1973|y\u0131l\u0131\nFatih Sultan Mehmet K\xF6pr\xFCs\xFC hangi y\u0131l a\xE7\u0131ld\u0131?|1988|y\u0131l\u0131\nMarmaray hangi y\u0131l a\xE7\u0131ld\u0131?|2013|y\u0131l\u0131\nAyasofya hangi y\u0131l tamamland\u0131?|537|y\u0131l\u0131\nTitanik hangi y\u0131l batt\u0131?|1912|y\u0131l\u0131\nEyfel Kulesi hangi y\u0131l tamamland\u0131?|1889|y\u0131l\u0131\nTelefonun patenti hangi y\u0131l al\u0131nd\u0131?|1876|y\u0131l\u0131\n\u0130lk iPhone hangi y\u0131l sat\u0131\u015Fa \xE7\u0131kt\u0131?|2007|y\u0131l\u0131\nYouTube hangi y\u0131l kuruldu?|2005|y\u0131l\u0131\nFacebook hangi y\u0131l kuruldu?|2004|y\u0131l\u0131\nGoogle hangi y\u0131l kuruldu?|1998|y\u0131l\u0131\nVikipedi hangi y\u0131l a\xE7\u0131ld\u0131?|2001|y\u0131l\u0131\nTRT ilk televizyon yay\u0131n\u0131n\u0131 hangi y\u0131l yapt\u0131?|1968|y\u0131l\u0131\nGalatasaray hangi y\u0131l kuruldu?|1905|y\u0131l\u0131\nFenerbah\xE7e hangi y\u0131l kuruldu?|1907|y\u0131l\u0131\nBe\u015Fikta\u015F hangi y\u0131l kuruldu?|1903|y\u0131l\u0131\nTrabzonspor hangi y\u0131l kuruldu?|1967|y\u0131l\u0131\nFrans\u0131z Devrimi hangi y\u0131l ba\u015Flad\u0131?|1789|y\u0131l\u0131\n\u0130lk modern Olimpiyat Oyunlar\u0131 hangi y\u0131l yap\u0131ld\u0131?|1896|y\u0131l\u0131\n\u0130lk futbol D\xFCnya Kupas\u0131 hangi y\u0131l oynand\u0131?|1930|y\u0131l\u0131\nAy, D\xFCnya'ya ortalama ka\xE7 kilometre uzaktad\u0131r?|384400|km\nD\xFCnya'n\u0131n ekvatordaki \xE7evresi ka\xE7 kilometredir?|40075|km\nAy'\u0131n \xE7ap\u0131 ka\xE7 kilometredir?|3474|km\nI\u015F\u0131k saniyede ka\xE7 kilometre yol al\u0131r?|299792|km\nG\xFCne\u015F \u0131\u015F\u0131\u011F\u0131 D\xFCnya'ya yakla\u015F\u0131k ka\xE7 saniyede ula\u015F\u0131r?|500|saniye\nMars'ta bir y\u0131l ka\xE7 D\xFCnya g\xFCn\xFC s\xFCrer?|687|g\xFCn\nMerk\xFCr'de bir y\u0131l ka\xE7 D\xFCnya g\xFCn\xFC s\xFCrer?|88|g\xFCn\nNept\xFCn'\xFCn bir y\u0131l\u0131 yakla\u015F\u0131k ka\xE7 D\xFCnya y\u0131l\u0131d\u0131r?|165|y\u0131l\n\u0130nsan kalbi bir g\xFCnde yakla\u015F\u0131k ka\xE7 kez atar?|100000|kez\nFilin hamileli\u011Fi yakla\u015F\u0131k ka\xE7 ay s\xFCrer?|22|ay\nKedinin hamileli\u011Fi yakla\u015F\u0131k ka\xE7 g\xFCn s\xFCrer?|65|g\xFCn\n\u0130ne\u011Fin hamileli\u011Fi yakla\u015F\u0131k ka\xE7 g\xFCn s\xFCrer?|283|g\xFCn\nTavuk yumurtas\u0131ndan civciv ka\xE7 g\xFCnde \xE7\u0131kar?|21|g\xFCn\n\xC7itan\u0131n en y\xFCksek h\u0131z\u0131 yakla\u015F\u0131k saatte ka\xE7 kilometredir?|110|km\nZ\xFCrafan\u0131n boynunda ka\xE7 omur vard\u0131r?|7|omur\n\u0130stanbul'un ka\xE7 il\xE7esi vard\u0131r?|39|il\xE7e\nAnkara'n\u0131n ka\xE7 il\xE7esi vard\u0131r?|25|il\xE7e\nT\xFCrkiye'nin ka\xE7 ili vard\u0131r?|81|il\nBirle\u015Fmi\u015F Milletler'e \xFCye ka\xE7 \xFClke vard\u0131r?|193|\xFClke\nAlmanya ka\xE7 eyaletten olu\u015Fur?|16|eyalet\nKur'an-\u0131 Kerim'de ka\xE7 sure vard\u0131r?|114|sure\nOkey tak\u0131m\u0131nda toplam ka\xE7 ta\u015F vard\u0131r?|106|ta\u015F\nDomino tak\u0131m\u0131nda ka\xE7 ta\u015F vard\u0131r?|28|ta\u015F\nRubik k\xFCp\xFCnde toplam ka\xE7 renkli kare vard\u0131r?|54|kare\nBasketbol \xE7emberi yerden ka\xE7 santimetre y\xFCksektedir?|305|cm\nFutbol kalesi ka\xE7 santimetre geni\u015Fliktedir?|732|cm\nErkekler voleybolda file ka\xE7 santimetredir?|243|cm\nMaraton tam olarak ka\xE7 metredir?|42195|metre\nBir g\xFCnde ka\xE7 dakika vard\u0131r?|1440|dakika\nBir haftada ka\xE7 saat vard\u0131r?|168|saat\nBir mil ka\xE7 metredir?|1609|metre\nBir deniz mili ka\xE7 metredir?|1852|metre\n365 g\xFCnl\xFCk bir y\u0131lda ka\xE7 saniye vard\u0131r?|31536000|saniye\nAlt\u0131n ka\xE7 derecede erir?|1064|\xB0C\nDemir ka\xE7 derecede erir?|1538|\xB0C\nG\xFCne\u015F'in y\xFCzeyi yakla\u015F\u0131k ka\xE7 derecedir?|5500|\xB0C\n\"Titanic\" filmi ka\xE7 Oscar kazand\u0131?|11|Oscar\n";
  }
});

// src/yakin.js
var require_yakin2 = __commonJS({
  "src/yakin.js"(exports2, module2) {
    var QS = require_metin().lines(require_yakin()).map(function(l) {
      return l.split("|");
    });
    var deck = [];
    var GAIN = [100, 60, 30];
    module2.exports = function(hub) {
      var G = { phase: "lobi", clock: new hub.Clock() }, count = { k: "count", t: "Soru say\u0131s\u0131", u: "", l: [5, 8, 12], v: 8 }, idx, q, ans, gain, pts;
      G.opts = [count];
      function shown() {
        return G.phase === "cevap" || G.phase === "ara" && G.prev === "cevap";
      }
      function next() {
        idx++;
        if (idx >= count.v) {
          G.phase = "bitti";
          q = null;
          return hub.push();
        }
        if (!deck.length) deck = hub.shuffle(QS.slice());
        q = deck.pop();
        ans = {};
        gain = {};
        G.phase = "soru";
        G.clock.run(3e4, reveal);
        hub.push();
      }
      function off(id) {
        return Math.abs(ans[id] - Number(q[1]));
      }
      function reveal() {
        G.phase = "cevap";
        var ids = Object.keys(ans);
        ids.forEach(function(id) {
          var r = ids.filter(function(x) {
            return off(x) < off(id);
          }).length;
          gain[id] = (GAIN[r] || 0) + (off(id) ? 0 : 50);
          pts[id] = (pts[id] || 0) + gain[id];
        });
        G.clock.run(9e3, next);
        hub.push();
      }
      G.reset = function() {
        idx = -1;
        q = null;
        ans = {};
        gain = {};
        pts = {};
      };
      G.enter = function() {
      };
      G.need = function() {
        return hub.online().length > 1 ? "" : "En az 2 ki\u015Fi gerekir";
      };
      G.start = function() {
        G.reset();
        next();
      };
      G.skip = function() {
        if (G.phase === "soru") reveal();
        else if (G.phase === "cevap") next();
      };
      G.tag = function(p) {
        return { s: pts[p.id] || 0, play: !!pts[p.id], done: G.phase === "soru" && ans[p.id] !== void 0 };
      };
      G.view = function() {
        var rows = !shown() ? [] : hub.players.filter(function(p) {
          return ans[p.id] !== void 0;
        }).sort(function(a, b) {
          return off(a.id) - off(b.id);
        }).map(function(p) {
          return { n: p.name, v: ans[p.id], w: gain[p.id] };
        });
        return { idx, count: count.v, left: G.clock.left(), q: q && q[0], unit: q && q[2], right: shown() ? Number(q[1]) : null, rows, skip: G.phase === "soru" ? "Cevab\u0131 g\xF6ster" : G.phase === "cevap" ? "Sonraki soru" : "" };
      };
      G.mine = function(p) {
        var v = ans[p.id];
        return { val: v === void 0 ? null : v, gain: shown() ? gain[p.id] || 0 : 0, s: pts[p.id] || 0 };
      };
      G.msg = function(p, m) {
        if (m.c !== "sayi" || G.phase !== "soru" || m.q !== idx || ans[p.id] !== void 0) return false;
        var t = String(m.t || "").split(",")[0].replace(/\D/g, "").slice(0, 12);
        if (!t) return false;
        ans[p.id] = Number(t);
        if (hub.online().every(function(x) {
          return ans[x.id] !== void 0;
        })) reveal();
        return true;
      };
      G.reset();
      return G;
    };
  }
});

// src/yalan.txt
var require_yalan = __commonJS({
  "src/yalan.txt"(exports2, module2) {
    module2.exports = "\u0130sko\xE7ya'n\u0131n ulusal hayvan\u0131 hangisidir?|Tek boynuzlu at|K\u0131z\u0131l tilki|Kutup bayku\u015Fu|Da\u011F ke\xE7isi\nWombat adl\u0131 hayvan\u0131n d\u0131\u015Fk\u0131s\u0131 ne \u015Feklindedir?|K\xFCp|Y\u0131ld\u0131z|Halka|D\xFC\u011F\xFCm\nAhtapotun kan\u0131 ne renktir?|Mavi|Siyah|Ye\u015Fil|Sar\u0131\nNokia telefondan \xE7ok \xF6nce ne \xFCreterek i\u015Fe ba\u015Flad\u0131?|K\xE2\u011F\u0131t|Peynir|Diki\u015F makinesi|Bal\u0131k konservesi\nNintendo 1889'da ne \xFCreterek kuruldu?|Oyun kart\u0131|U\xE7urtma|Pirin\xE7 rak\u0131s\u0131|Tahta bebek\nLamborghini spor arabadan \xF6nce ne \xFCretiyordu?|Trakt\xF6r|\xC7ama\u015F\u0131r makinesi|Bisiklet|Kahve makinesi\nKet\xE7ap 1830'larda ABD'de ne olarak sat\u0131l\u0131yordu?|\u0130la\xE7|Sa\xE7 boyas\u0131|Ayakkab\u0131 cilas\u0131|B\xF6cek zehri\nAvustralya ordusu 1932'de hangi hayvana kar\u015F\u0131 harek\xE2t d\xFCzenledi?|Emu|Kanguru|Tav\u015Fan|Timsah\nVen\xFCs'te bir g\xFCn neyden daha uzundur?|Bir y\u0131l\u0131ndan|D\xFCnya'daki on y\u0131ldan|Ay'daki bir y\u0131ldan|Bir insan \xF6mr\xFCnden\nSu samurlar\u0131 uyurken birbirinden ayr\u0131lmamak i\xE7in ne yapar?|El ele tutu\u015Fur|Kuyruklar\u0131n\u0131 ba\u011Flar|Ayn\u0131 kayaya yap\u0131\u015F\u0131r|S\u0131rayla n\xF6bet tutar\nOxford'da e\u011Fitim, hangi imparatorlu\u011Fun kurulu\u015Fundan daha eskidir?|Aztek|Roma|Pers|Bizans\nTarihin en k\u0131sa sava\u015F\u0131 olan \u0130ngiltere-Zanzibar Sava\u015F\u0131 yakla\u015F\u0131k ne kadar s\xFCrd\xFC?|38 dakika|3 saat|11 dakika|1 g\xFCn\nEski M\u0131s\u0131r mezarlar\u0131nda bulunan ve bozulmadan kalabilen yiyecek hangisidir?|Bal|Peynir|Kuru incir|Tuzlu bal\u0131k\n\u0130svi\xE7re'de tek ba\u015F\u0131na beslenmesi yasak olan hayvan hangisidir?|Ginepig|Kedi|Kaplumba\u011Fa|Akvaryum salyangozu\nKutup ay\u0131s\u0131n\u0131n t\xFCylerinin alt\u0131ndaki derisi ne renktir?|Siyah|Pembe|Mavi|Gri\nBluetooth ad\u0131n\u0131 kimden al\u0131r?|Bir Viking kral\u0131ndan|Mucidin k\xF6pe\u011Finden|Bir di\u015F hekiminden|Bir korsan gemisinden\nPringles kutusunu tasarlayan ki\u015Finin k\xFCllerinin bir k\u0131sm\u0131 nereye kondu?|Pringles kutusuna|Uzaya|Patates tarlas\u0131na|Bir futbol topuna\nBalonlu naylon ilk olarak ne olsun diye yap\u0131ld\u0131?|Duvar k\xE2\u011F\u0131d\u0131|Ya\u011Fmurluk|Can yele\u011Fi|\xC7ocuk oyunca\u011F\u0131\nOyun hamuru Play-Doh ilk ba\u015Fta ne i\xE7in sat\u0131l\u0131yordu?|Duvar k\xE2\u011F\u0131d\u0131 temizlemek|Di\u015F kal\u0131b\u0131 almak|Boru tamir etmek|Fare yakalamak\nKar\u0131ncalar\u0131n v\xFCcudunda hangi organ yoktur?|Akci\u011Fer|Mide|Beyin|G\xF6z\nKelebekler tad\u0131 neresiyle al\u0131r?|Ayaklar\u0131yla|Kanatlar\u0131yla|G\xF6zleriyle|Karn\u0131yla\nDenizy\u0131ld\u0131z\u0131n\u0131n v\xFCcudunda hangi organ yoktur?|Beyin|Mide|A\u011F\u0131z|Ayak\nKoalalar\u0131n nesi insan\u0131nkine \u015Fa\u015F\u0131rt\u0131c\u0131 bi\xE7imde benzer?|Parmak izi|Kahkahas\u0131|Kalp at\u0131\u015F\u0131|Sa\xE7 teli\nKediler hangi tad\u0131 alamaz?|Tatl\u0131|Tuzlu|Ac\u0131|Ek\u015Fi\nBaz\u0131 penguenler e\u015F aday\u0131na ne hediye eder?|\xC7ak\u0131l ta\u015F\u0131|Bal\u0131k|Yosun|Buz par\xE7as\u0131\nEyfel Kulesi s\u0131cak havada ne yapar?|Uzar|Renk de\u011Fi\u015Ftirir|Ses \xE7\u0131kar\u0131r|K\u0131sal\u0131r\nJaponya'da s\xFCs i\xE7in k\xFCp \u015Feklinde yeti\u015Ftirilen meyve hangisidir?|Karpuz|Elma|Kavun|Portakal\nTuruncusu yayg\u0131nla\u015Fmadan \xF6nce havu\xE7lar\u0131n \xE7o\u011Fu ne renkti?|Mor|Mavi|Pembe|Ye\u015Fil\nAstronotlar\u0131n uzayda nesi uzar?|Boylar\u0131|Burunlar\u0131|Parmaklar\u0131|Di\u015Fleri\nAstronotlara g\xF6re Ay tozu ne gibi kokar?|Barut|Tereya\u011F\u0131|Islak k\xF6pek|Nane\nVatikan'daki bankamatiklerde hangi dil se\xE7ene\u011Fi vard\u0131r?|Latince|Aramice|Antik Yunanca|Esperanto\nSuudi Arabistan'\u0131n Avustralya'dan ithal etti\u011Fi hayvan hangisidir?|Deve|At|Akrep|\u015Eahin\nBig Ben asl\u0131nda neyin ad\u0131d\u0131r?|\xC7an\u0131n|Saatin yelkovan\u0131n\u0131n|Kulenin mimar\u0131n\u0131n|K\xF6pr\xFCn\xFCn\nAlbert Einstein'a 1952'de hangi g\xF6rev teklif edildi?|\u0130srail cumhurba\u015Fkanl\u0131\u011F\u0131|NASA ba\u015Fkanl\u0131\u011F\u0131|Nobel j\xFCri ba\u015Fkanl\u0131\u011F\u0131|Almanya e\u011Fitim bakanl\u0131\u011F\u0131\nBarkodu kasada okutulan ilk \xFCr\xFCn neydi?|Sak\u0131z|S\xFCt|Sabun|\xC7orap\neBay'de sat\u0131lan ilk \xFCr\xFCn neydi?|Bozuk lazer i\u015Faretleyici|Eski bir kamera|K\u0131r\u0131k gitar|Beyzbol kart\u0131\nYouTube ilk ba\u015Fta ne sitesi olarak d\xFC\u015F\xFCn\xFClm\xFC\u015Ft\xFC?|\xC7\xF6p\xE7atanl\u0131k|Yemek tarifi|Hava durumu|Emlak ilan\u0131\nYeti\u015Fkin filler hangi hareketi yapamaz?|Z\u0131plamak|Y\xFCzmek|Geri y\xFCr\xFCmek|Diz \xE7\xF6kmek\nTimsahlar neyini d\u0131\u015Far\u0131 \xE7\u0131karamaz?|Dilini|T\u0131rnaklar\u0131n\u0131|G\xF6z kapa\u011F\u0131n\u0131|Di\u015Flerini\nDeve ku\u015Funun g\xF6z\xFC, neyinden daha b\xFCy\xFCkt\xFCr?|Beyninden|Kalbinden|Aya\u011F\u0131ndan|Yumurtas\u0131ndan\nMavi balinan\u0131n dili yakla\u015F\u0131k hangi hayvan kadar a\u011F\u0131r olabilir?|Fil|At|Aslan|Koyun\nHamam b\xF6ce\u011Fi neyi olmadan g\xFCnlerce ya\u015Fayabilir?|Ba\u015F\u0131|Kalbi|Kan\u0131|Midesi\nLego her y\u0131l rekor say\u0131da ne \xFCretir?|Lastik|\u015Eapka|D\xFC\u011Fme|Kap\u0131 kolu\nKruvasan\u0131n k\xF6keni hangi \u015Fehre dayan\u0131r?|Viyana|Paris|Marsilya|Br\xFCksel\n\u015Eans kurabiyesinin k\xF6keni hangi \xFClkeye dayan\u0131r?|Japonya|\xC7in|Tayland|Hindistan\nPanama \u015Fapkas\u0131 asl\u0131nda hangi \xFClkeden gelir?|Ekvador|Panama|K\xFCba|Meksika\nAnlat\u0131lana g\xF6re Napolyon'a bir av partisinde hangi hayvanlar sald\u0131rd\u0131?|Tav\u015Fanlar|Kazlar|Domuzlar|Ar\u0131lar\nAntik Romal\u0131lar di\u015Flerini beyazlatmak i\xE7in ne kullan\u0131rd\u0131?|\u0130drar|Limon kabu\u011Fu|Un|Deniz suyu\nHeredot'a g\xF6re eski M\u0131s\u0131rl\u0131lar kedileri \xF6l\xFCnce yas i\xE7in neyini t\u0131ra\u015F ederdi?|Ka\u015Flar\u0131n\u0131|Sakallar\u0131n\u0131|Kollar\u0131n\u0131|Bacaklar\u0131n\u0131\nD\xFCnyadaki oksijenin yakla\u015F\u0131k yar\u0131s\u0131 nerede \xFCretilir?|Okyanuslarda|Amazon orman\u0131nda|Kutuplarda|\xC7ay\u0131rlarda\nY\u0131ld\u0131r\u0131m\u0131n ge\xE7ti\u011Fi hava neyden daha s\u0131cakt\u0131r?|G\xFCne\u015F'in y\xFCzeyinden|G\xFCne\u015F'in merkezinden|Bir atom bombas\u0131n\u0131n merkezinden|Ba\u015Fka y\u0131ld\u0131zlar\u0131n \xE7ekirde\u011Finden\nYeti\u015Fkin kediler en \xE7ok kimlerle ileti\u015Fim i\xE7in miyavlar?|\u0130nsanlarla|Farelerle|K\xF6peklerle|Ku\u015Flarla\n";
  }
});

// src/yalan.js
var require_yalan2 = __commonJS({
  "src/yalan.js"(exports2, module2) {
    var metin = require_metin();
    var QS = metin.lines(require_yalan()).map(function(l) {
      return l.split("|");
    });
    var deck = [];
    module2.exports = function(hub) {
      var G = { phase: "lobi", clock: new hub.Clock() }, count = { k: "count", t: "Soru say\u0131s\u0131", u: "", l: [4, 6, 10], v: 6 }, idx, q, lies, warn, list, picks, gain, pts;
      G.opts = [count];
      function is(ph) {
        return G.phase === ph || G.phase === "ara" && G.prev === ph;
      }
      function next() {
        idx++;
        if (idx >= count.v) {
          G.phase = "bitti";
          q = null;
          return hub.push();
        }
        if (!deck.length) deck = hub.shuffle(QS.slice());
        q = deck.pop();
        lies = {};
        warn = {};
        list = [];
        picks = {};
        gain = {};
        G.phase = "yaz";
        G.clock.run(6e4, choose);
        hub.push();
      }
      function add(t, id) {
        var k = metin.norm(t), o = list.filter(function(x) {
          return x.k === k;
        })[0];
        if (!o) {
          o = { k, t: metin.upper(t), by: [], ok: false };
          list.push(o);
        }
        if (id) o.by.push(id);
        return o;
      }
      function choose() {
        add(q[1]).ok = true;
        Object.keys(lies).forEach(function(id) {
          add(lies[id], id);
        });
        for (var i = 2; i < q.length && list.length < 4; i++) add(q[i]);
        hub.shuffle(list);
        G.phase = "sec";
        G.clock.run(4e4, reveal);
        hub.push();
      }
      function reveal() {
        G.phase = "cevap";
        function give(id, n) {
          gain[id] = (gain[id] || 0) + n;
          pts[id] = (pts[id] || 0) + n;
        }
        Object.keys(picks).forEach(function(id) {
          var o = list[picks[id]];
          if (o.ok) give(id, 100);
          else o.by.forEach(function(x) {
            give(x, 50);
          });
        });
        G.clock.run(12e3, next);
        hub.push();
      }
      function names(ids) {
        return hub.players.filter(function(p) {
          return ids.indexOf(p.id) >= 0;
        }).map(function(p) {
          return p.name;
        });
      }
      G.reset = function() {
        idx = -1;
        q = null;
        lies = {};
        warn = {};
        list = [];
        picks = {};
        gain = {};
        pts = {};
      };
      G.enter = function() {
      };
      G.need = function() {
        return hub.online().length > 1 ? "" : "En az 2 ki\u015Fi gerekir, 3 ve \xFCst\xFC daha iyi";
      };
      G.start = function() {
        G.reset();
        next();
      };
      G.skip = function() {
        if (G.phase === "yaz") choose();
        else if (G.phase === "sec") reveal();
        else if (G.phase === "cevap") next();
      };
      G.tag = function(p) {
        return { s: pts[p.id] || 0, play: !!pts[p.id], done: G.phase === "yaz" && !!lies[p.id] || G.phase === "sec" && picks[p.id] !== void 0 };
      };
      G.view = function() {
        var end = is("cevap");
        return {
          idx,
          count: count.v,
          left: G.clock.left(),
          q: q && q[0],
          skip: G.phase === "yaz" ? "Yazmay\u0131 bitir" : G.phase === "sec" ? "Cevab\u0131 g\xF6ster" : G.phase === "cevap" ? "Sonraki soru" : "",
          list: list.map(function(o, i) {
            return end ? { t: o.t, ok: o.ok, by: names(o.by), who: names(Object.keys(picks).filter(function(id) {
              return picks[id] === i;
            })) } : { t: o.t };
          })
        };
      };
      G.mine = function(p) {
        var own = -1;
        list.forEach(function(o, i) {
          if (o.by.indexOf(p.id) >= 0) own = i;
        });
        return { lie: lies[p.id] || "", warn: warn[p.id] || "", own, pick: picks[p.id] === void 0 ? -1 : picks[p.id], gain: is("cevap") ? gain[p.id] || 0 : 0, s: pts[p.id] || 0 };
      };
      G.msg = function(p, m) {
        var t, o;
        if (m.q !== idx) return false;
        if (m.c === "yalan" && G.phase === "yaz") {
          t = metin.clean(m.t, 40);
          if (!metin.norm(t)) return false;
          if (metin.near(metin.norm(t), metin.norm(q[1]))) {
            warn[p.id] = t;
            return true;
          }
          warn[p.id] = "";
          lies[p.id] = t;
          if (hub.online().every(function(x) {
            return lies[x.id];
          })) choose();
          return true;
        }
        if (m.c === "sec" && G.phase === "sec" && picks[p.id] === void 0) {
          o = list[m.n];
          if (!o || o.by.indexOf(p.id) >= 0) return false;
          picks[p.id] = m.n;
          if (hub.online().every(function(x) {
            return picks[x.id] !== void 0;
          })) reveal();
          return true;
        }
        return false;
      };
      G.reset();
      return G;
    };
  }
});

// src/kim.txt
var require_kim = __commonJS({
  "src/kim.txt"(exports2, module2) {
    module2.exports = 'Bulu\u015Fmaya en \xE7ok kim ge\xE7 kal\u0131r?\nIss\u0131z adada en uzun kim hayatta kal\u0131r?\nTelefonunu en \xE7ok kim elinden b\u0131rakmaz?\nPiyangoyu kazansa paray\u0131 en h\u0131zl\u0131 kim bitirir?\nFilmin ortas\u0131nda en \xF6nce kim uyuyakal\u0131r?\nKorku filminde en \xE7ok kim ba\u011F\u0131r\u0131r?\nS\u0131r tutmay\u0131 en az kim becerir?\nYeme\u011Fin son lokmas\u0131n\u0131 kim kapar?\nF\u0131kra anlat\u0131rken en \xF6nce kim g\xFCler?\nYolda en kolay kim kaybolur?\nD\xFC\u011F\xFCnde pistten en son kim iner?\nBir g\xFCn \xFCnl\xFC olsa kime \u015Fa\u015F\u0131rmazs\u0131n\u0131z?\nEn k\xF6t\xFC \u015Fark\u0131y\u0131 en y\xFCksek sesle kim s\xF6yler?\nAnahtar\u0131n\u0131 en \xE7ok kim unutur?\nSabah uyand\u0131rmas\u0131 en zor ki\u015Fi kim?\nAl\u0131\u015Fveri\u015Fte en \xE7ok kim pazarl\u0131k yapar?\nEn \xE7ok kim "be\u015F dakikaya geliyorum" der?\nOyunda kaybedince en \xE7ok kim bozulur?\nOyunda en \xE7ok kim hile yapar?\nMutfakta en b\xFCy\xFCk da\u011F\u0131n\u0131kl\u0131\u011F\u0131 kim \xE7\u0131kar\u0131r?\nUzayl\u0131larla kar\u015F\u0131la\u015Fsa ilk kim sohbet a\xE7ar?\nBa\u015Fkas\u0131n\u0131n taba\u011F\u0131ndan en \xE7ok kim yer?\nEn \xE7ok kim selfie \xE7eker?\nMesajlara en ge\xE7 kim cevap verir?\nHer konuda fikri olan ki\u015Fi kim?\nDiyete ba\u015Flay\u0131p ak\u015Fama kim bozar?\nEn \xE7ok kim kargo bekler?\nHayvanat bah\xE7esi a\xE7sa kime yak\u0131\u015F\u0131r?\nK\xFC\xE7\xFCk bir b\xF6cekten en \xE7ok kim korkar?\nYar\u0131\u015Fma program\u0131na \xE7\u0131ksa en uza\u011Fa kim gider?\nHerkesin do\u011Fum g\xFCn\xFCn\xFC kim hat\u0131rlar?\nHerkesin do\u011Fum g\xFCn\xFCn\xFC kim unutur?\nBir hafta telefonsuz en zor kim ya\u015Far?\nYola \xE7\u0131karken en \xE7ok e\u015Fyay\u0131 kim al\u0131r?\nHaritaya bakmadan yola kim \xE7\u0131kar, sonra kaybolur?\nEn g\xFCzel yeme\u011Fi kim yapar?\nMutfa\u011Fa girmese daha iyi olacak ki\u015Fi kim?\n\xC7ocukken en yaramaz\u0131 kimdi?\nEn \xE7ok kim a\u011Flayarak film izler?\nZombi istilas\u0131nda ekibin lideri kim olur?\nZombi istilas\u0131nda ilk kim yakalan\u0131r?\nEn kolay kim kand\u0131r\u0131l\u0131r?\nEn ciddi y\xFCzle \u015Fakay\u0131 kim yapar?\nAyn\u0131 hik\xE2yeyi en \xE7ok kim tekrar anlat\u0131r?\nMisafirlikten en son kim kalkar?\nRestoranda en uzun kim d\xFC\u015F\xFCn\xFCr, sonra ayn\u0131 \u015Feyi s\xF6yler?\nHesab\u0131 \xF6demek i\xE7in en \xE7ok kim \u0131srar eder?\nHesap gelince en \xE7ok kim tuvalete gider?\nBur\xE7lara en \xE7ok kim inan\u0131r?\nKom\u015Fular\u0131n b\xFCt\xFCn haberini kim bilir?\nArabada m\xFCzi\u011Fi en \xE7ok kim de\u011Fi\u015Ftirir?\nYan koltukta en \xE7ok kim \u015Fof\xF6re kar\u0131\u015F\u0131r?\nKumanday\u0131 en zor kim b\u0131rak\u0131r?\nBir i\u015F kursa en ba\u015Far\u0131l\u0131s\u0131 kim olur?\nD\xFCnya turuna \xE7\u0131ksa d\xF6nmeyecek ki\u015Fi kim?\nEn \xE7ok kim "ben demi\u015Ftim" der?\nHediye se\xE7meyi en iyi kim becerir?\nEvini en \xE7ok kim toplar?\n\xC7ay\u0131 kim en \xE7ok i\xE7er?\nKendi kendine en \xE7ok kim konu\u015Fur?\nDans yar\u0131\u015Fmas\u0131n\u0131 kim kazan\u0131r?\nBu oyunda en \xE7ok oyu kim al\u0131r san\u0131yorsunuz?\nYeni y\u0131lda verdi\u011Fi s\xF6z\xFC ilk kim bozar?\nGizlice en \xE7ok abur cuburu kim yer?\nKavga \xE7\u0131ksa aray\u0131 kim bulur?\nEn rahat kim \xF6z\xFCr diler?\n';
  }
});

// src/kim.js
var require_kim2 = __commonJS({
  "src/kim.js"(exports2, module2) {
    var QS = require_metin().lines(require_kim());
    var deck = [];
    module2.exports = function(hub) {
      var G = { phase: "lobi", clock: new hub.Clock() }, count = { k: "count", t: "Soru say\u0131s\u0131", u: "", l: [8, 12, 20], v: 12 }, idx, q, votes, rows, gain, pts;
      G.opts = [count];
      function shown() {
        return G.phase === "cevap" || G.phase === "ara" && G.prev === "cevap";
      }
      function next() {
        idx++;
        if (idx >= count.v) {
          G.phase = "bitti";
          q = "";
          return hub.push();
        }
        if (!deck.length) deck = hub.shuffle(QS.slice());
        q = deck.pop();
        votes = {};
        rows = [];
        gain = {};
        G.phase = "soru";
        G.clock.run(25e3, reveal);
        hub.push();
      }
      function reveal() {
        var n = {}, top = 0;
        Object.keys(votes).forEach(function(id) {
          var v = votes[id];
          n[v] = (n[v] || 0) + 1;
          top = Math.max(top, n[v]);
        });
        rows = hub.players.filter(function(p) {
          return n[p.no];
        }).map(function(p) {
          return { n: p.name, c: n[p.no], top: n[p.no] === top };
        }).sort(function(a, b) {
          return b.c - a.c;
        });
        Object.keys(votes).forEach(function(id) {
          if (top > 1 && n[votes[id]] === top) {
            gain[id] = 10;
            pts[id] = (pts[id] || 0) + 10;
          }
        });
        G.phase = "cevap";
        G.clock.run(8e3, next);
        hub.push();
      }
      G.reset = function() {
        idx = -1;
        q = "";
        votes = {};
        rows = [];
        gain = {};
        pts = {};
      };
      G.enter = function() {
      };
      G.need = function() {
        return hub.online().length > 2 ? "" : "En az 3 ki\u015Fi gerekir, 4 ve \xFCst\xFC daha iyi";
      };
      G.start = function() {
        G.reset();
        next();
      };
      G.skip = function() {
        if (G.phase === "soru") reveal();
        else if (G.phase === "cevap") next();
      };
      G.tag = function(p) {
        return { s: pts[p.id] || 0, play: !!pts[p.id], done: G.phase === "soru" && !!votes[p.id] };
      };
      G.view = function() {
        return { idx, count: count.v, left: G.clock.left(), q, rows, skip: G.phase === "soru" ? "Sonucu g\xF6ster" : G.phase === "cevap" ? "Sonraki soru" : "" };
      };
      G.mine = function(p) {
        return { vote: votes[p.id] || 0, gain: shown() ? gain[p.id] || 0 : 0, s: pts[p.id] || 0 };
      };
      G.msg = function(p, m) {
        if (m.c !== "kim" || G.phase !== "soru" || m.q !== idx || !hub.online().some(function(x) {
          return x.no === m.n;
        })) return false;
        votes[p.id] = m.n;
        if (hub.online().every(function(x) {
          return votes[x.id];
        })) reveal();
        return true;
      };
      G.reset();
      return G;
    };
  }
});

// src/isim.js
var require_isim = __commonJS({
  "src/isim.js"(exports2, module2) {
    var metin = require_metin();
    var CATS = ["\u0130sim", "\u015Eehir", "Hayvan", "Bitki", "E\u015Fya"];
    var LETTERS = "ABC\xC7DEFGH\u0130KLMNOPRS\u015ETUYZ".split("");
    module2.exports = function(hub) {
      var G = { phase: "lobi", clock: new hub.Clock() }, rounds = { k: "rounds", t: "Tur say\u0131s\u0131", u: "", l: [3, 5, 8], v: 5 }, secs = { k: "secs", t: "Yazma s\xFCresi", u: " sn", l: [60, 90, 120], v: 90 }, idx, letter, bag, ans, ended, cat, bad, seen, pts;
      G.opts = [rounds, secs];
      function first(t) {
        var c = metin.upper(t.charAt(0));
        return c === letter || letter === "\u0130" && c === "I";
      }
      function next() {
        idx++;
        if (idx >= rounds.v) {
          G.phase = "bitti";
          return hub.push();
        }
        if (!bag.length) bag = hub.shuffle(LETTERS.slice());
        letter = bag.pop();
        ans = {};
        ended = "";
        cat = -1;
        G.phase = "harf";
        G.clock.run(4e3, function() {
          G.phase = "yaz";
          G.clock.run(secs.v * 1e3, check);
          hub.push();
        });
        hub.push();
      }
      function check() {
        if (cat >= 0) rows().forEach(function(r) {
          pts[r.id] = (pts[r.id] || 0) + r.w;
        });
        cat++;
        bad = {};
        seen = {};
        if (cat >= CATS.length) return next();
        G.phase = "kontrol";
        G.clock.run(25e3, check);
        hub.push();
      }
      function rows() {
        var voters = hub.online(), l = hub.players.filter(function(p) {
          return ans[p.id] && ans[p.id][cat];
        }).map(function(p) {
          var t = ans[p.id][cat], b = Object.keys(bad[p.no] || {}).length, n = voters.filter(function(x) {
            return x !== p;
          }).length;
          return { id: p.id, no: p.no, n: p.name, t, x: b, k: metin.norm(t), ok: first(t) && metin.norm(t).length > 1 && !(b && b * 2 > n), w: 0 };
        }), good = l.filter(function(r) {
          return r.ok;
        });
        good.forEach(function(r) {
          r.w = good.length === 1 ? 20 : good.filter(function(x) {
            return x.k === r.k;
          }).length > 1 ? 5 : 10;
        });
        return l;
      }
      G.reset = function() {
        idx = -1;
        letter = "";
        bag = [];
        ans = {};
        ended = "";
        cat = -1;
        bad = {};
        seen = {};
        pts = {};
      };
      G.enter = function() {
      };
      G.need = function() {
        return hub.online().length > 1 ? "" : "En az 2 ki\u015Fi gerekir";
      };
      G.start = function() {
        G.reset();
        next();
      };
      G.skip = function() {
        if (G.phase === "yaz" || G.phase === "kontrol") check();
      };
      G.tag = function(p) {
        return { s: pts[p.id] || 0, play: G.phase !== "lobi" && G.phase !== "bitti" && !!ans[p.id] || !!pts[p.id], done: G.phase === "kontrol" && !!seen[p.id] };
      };
      G.view = function() {
        return {
          idx,
          count: rounds.v,
          left: G.clock.left(),
          letter,
          cats: CATS,
          cat,
          ended,
          skip: G.phase === "yaz" ? "Yazmay\u0131 bitir" : G.phase === "kontrol" ? "Devam" : "",
          rows: cat >= 0 && cat < CATS.length ? rows().map(function(r) {
            return { no: r.no, n: r.n, t: r.t, x: r.x, w: r.w };
          }) : []
        };
      };
      G.mine = function(p) {
        return { ans: ans[p.id] || [], seen: !!seen[p.id], bad: Object.keys(bad).filter(function(k) {
          return bad[k][p.id];
        }).map(Number), s: pts[p.id] || 0 };
      };
      G.msg = function(p, m) {
        var a, l;
        if (m.c === "yaz" && G.phase === "yaz" && m.q === idx && Array.isArray(m.a)) {
          a = ans[p.id] = CATS.map(function(c, i) {
            return metin.clean(m.a[i], 24);
          });
          if (m.end === true && !ended && a.every(function(t) {
            return t && first(t);
          })) {
            ended = p.name;
            if (G.clock.left() > 1e4) G.clock.run(1e4, check);
            return true;
          }
          return false;
        }
        if (G.phase !== "kontrol" || m.k !== cat) return false;
        if (m.c === "itiraz" && m.n !== p.no && rows().some(function(r) {
          return r.no === m.n;
        })) {
          l = bad[m.n] = bad[m.n] || {};
          if (l[p.id]) delete l[p.id];
          else l[p.id] = 1;
          return true;
        }
        if (m.c === "tamam") {
          seen[p.id] = 1;
          if (hub.online().every(function(x) {
            return seen[x.id];
          })) check();
          return true;
        }
        return false;
      };
      G.reset();
      return G;
    };
  }
});

// src/oyun.js
var require_oyun = __commonJS({
  "src/oyun.js"(exports2, module2) {
    var crypto2 = require("crypto");
    var GAMES = { tabu: require_tabu(), bilgi: require_bilgi(), ciz: require_ciz(), casus: require_casus(), tombala: require_tombala(), yakin: require_yakin2(), yalan: require_yalan2(), kim: require_kim2(), isim: require_isim() };
    function Clock() {
      var t = null, end = 0, rest = 0, fn = null, me = this;
      this.run = function(ms, f) {
        clearTimeout(t);
        fn = f;
        end = Date.now() + ms;
        t = setTimeout(function() {
          t = null;
          rest = 0;
          f();
        }, ms);
      };
      this.left = function() {
        return t ? Math.max(0, end - Date.now()) : rest;
      };
      this.stop = function() {
        clearTimeout(t);
        t = null;
        rest = 0;
        fn = null;
      };
      this.pause = function() {
        if (!t) return;
        var l = Math.max(500, me.left());
        clearTimeout(t);
        t = null;
        rest = l;
      };
      this.resume = function() {
        if (!t && rest && fn) me.run(rest, fn);
      };
    }
    module2.exports = function(qr2) {
      var hub = { players: [] }, tvs = [], cur = "", G = null, pushT2 = null, no = 0, api = {};
      hub.rnd = function(n) {
        return crypto2.randomBytes(4).readUInt32BE(0) % n;
      };
      hub.shuffle = function(a) {
        for (var i = a.length - 1; i > 0; i--) {
          var j = hub.rnd(i + 1), t = a[i];
          a[i] = a[j];
          a[j] = t;
        }
        return a;
      };
      hub.on = function(p) {
        return p.socks.length > 0;
      };
      hub.online = function() {
        return hub.players.filter(hub.on);
      };
      hub.raw = function(o, p) {
        var s = JSON.stringify(o);
        (p ? p.socks : tvs).forEach(function(c) {
          c.send(s);
        });
      };
      hub.Clock = Clock;
      function host() {
        return hub.online()[0] || null;
      }
      function idle() {
        return !G || G.phase === "lobi" || G.phase === "bitti";
      }
      function purge() {
        hub.players = hub.online();
      }
      function send2() {
        pushT2 = null;
        var h = host(), g = { game: cur, phase: "menu" }, v = G ? G.view() : {}, k;
        for (k in v) g[k] = v[k];
        if (G) {
          g.phase = G.phase;
          g.need = G.need();
          g.opts = G.phase === "lobi" ? G.opts : null;
        }
        g.players = [];
        hub.players.forEach(function(p) {
          var t = G && G.tag(p) || {}, o = { n: p.name, no: p.no, on: hub.on(p), host: p === h }, k2;
          if (!o.on && !t.play) return;
          for (k2 in t) o[k2] = t[k2];
          g.players.push(o);
        });
        hub.raw({ g });
        hub.online().forEach(function(p) {
          var m = G ? G.mine(p) : {};
          m.name = p.name;
          m.no = p.no;
          m.host = p === h;
          hub.raw({ g, me: m }, p);
        });
      }
      hub.push = function() {
        if (!pushT2) pushT2 = setTimeout(send2, 30);
      };
      function pick(n) {
        if (n && !Object.prototype.hasOwnProperty.call(GAMES, n)) return;
        if (G) G.clock.stop();
        cur = n || "";
        purge();
        G = n ? GAMES[n](hub) : null;
        if (G) hub.players.forEach(G.enter);
        hub.push();
      }
      function reset() {
        G.clock.stop();
        purge();
        G.phase = "lobi";
        G.reset();
      }
      function pause() {
        if (!idle() && G.phase !== "ara" && G.clock.left()) {
          G.clock.pause();
          G.prev = G.phase;
          G.phase = "ara";
        }
      }
      api.toggle = function() {
        if (!G) return;
        if (G.phase === "lobi") {
          if (!G.need()) {
            purge();
            G.start();
          }
        } else if (G.phase === "bitti") reset();
        else if (G.phase === "ara") {
          G.phase = G.prev;
          G.clock.resume();
        } else if (!G.ok || !G.ok()) pause();
        hub.push();
      };
      api.playing = function() {
        return !!G;
      };
      api.tv = function(c) {
        tvs.push(c);
        var q = qr2();
        c.send(JSON.stringify({ qr: q.svg, addr: q.addr }));
        if (G && G.tv) c.send(JSON.stringify(G.tv()));
        hub.push();
        c.onmessage = function(s) {
          var m;
          try {
            m = JSON.parse(s);
          } catch (e) {
            return;
          }
          if (m && m.c === "pick" && !G) pick(String(m.n));
        };
        c.onclose = function() {
          tvs = tvs.filter(function(x) {
            return x !== c;
          });
          if (!tvs.length) {
            pause();
            hub.push();
          }
        };
      };
      api.join = function(c, m) {
        var id = String(m.id || ""), name = String(m.name || "").replace(/\s+/g, " ").trim().slice(0, 14), p;
        if (!/^[a-z0-9]{16,40}$/.test(id) || !name) return c.close();
        p = hub.players.filter(function(x) {
          return x.id === id;
        })[0];
        if (!p) {
          if (hub.players.length >= 40) {
            c.send('{"full":1}');
            return setTimeout(c.close, 200);
          }
          p = { id, no: ++no, name, socks: [] };
          hub.players.push(p);
          p.socks.push(c);
          if (G) G.enter(p);
        } else p.socks.push(c);
        p.name = name;
        if (G && G.back) G.back(p);
        hub.push();
        c.onmessage = function(s) {
          var m2, boss = p === host(), o;
          try {
            m2 = JSON.parse(s);
          } catch (e) {
            return;
          }
          if (!m2 || typeof m2 !== "object") return;
          if (m2.c === "pick") {
            if (!boss) return;
            pick(String(m2.n || ""));
          } else if (!G) return;
          else if (m2.c === "toggle") {
            if (boss) api.toggle();
            return;
          } else if (m2.c === "new") {
            if (!boss) return;
            reset();
          } else if (m2.c === "skip") {
            if (!boss || !G.skip || G.phase === "ara") return;
            G.skip();
          } else if (m2.c === "opt") {
            o = G.opts.filter(function(x) {
              return x.k === m2.k;
            })[0];
            if (!boss || G.phase !== "lobi" || !o || o.l.indexOf(m2.n) < 0) return;
            o.v = m2.n;
          } else if (G.phase === "ara" || !G.msg(p, m2)) return;
          hub.push();
        };
        c.onclose = function() {
          p.socks = p.socks.filter(function(x) {
            return x !== c;
          });
          setTimeout(function() {
            if (!hub.on(p) && idle()) {
              hub.players = hub.players.filter(function(x) {
                return x !== p;
              });
              hub.push();
            }
          }, 6e4);
          hub.push();
        };
      };
      api.ping = function() {
        tvs.forEach(function(c) {
          c.ping();
        });
        hub.players.forEach(function(p) {
          p.socks.forEach(function(c) {
            c.ping();
          });
        });
      };
      api.stop = function() {
        if (G) G.clock.stop();
        clearTimeout(pushT2);
      };
      return api;
    };
  }
});

// src/oyun-tv.html
var require_oyun_tv = __commonJS({
  "src/oyun-tv.html"(exports2, module2) {
    module2.exports = "<!DOCTYPE html>\n<html lang=\"tr\"><head><meta charset=\"utf-8\"><title>Oyunlar</title>\n<style>\n*{box-sizing:border-box}body{margin:0;height:100vh;overflow:hidden;background:#1d1a2b;color:#fff;font-family:sans-serif}\nh1,h2,p,ul{margin:0;padding:0}ul{list-style:none}button{font:inherit;color:inherit;border:0;text-align:left}\n.hide{display:none!important}section{position:absolute;top:0;right:0;bottom:0;left:0;display:grid}\n.qr{background:#fff;border-radius:1vw;padding:1vh;line-height:0}.qr svg{width:100%;height:100%}\n/* Oyun se\xE7imi */\n#menu{grid-template-columns:25vw 1fr;grid-gap:3vw;padding:5vh 3vw}#menu .qr{width:25vw;height:25vw}#menu .ad{font-size:3vh;margin-top:2vh;text-align:center;font-weight:700}\n#menu h1{font-size:7vh}#menu .mu{font-size:2.800vh;margin:1vh 0 3vh}.mu{color:#cfcade}\n#gs{display:grid;grid-template-columns:1fr 1fr 1fr;grid-gap:1vw}#gs button{background:#38334d;border-radius:1vw;padding:1.800vh 1.200vw;min-height:17vh}#gs b{display:block;font-size:3.300vh;margin-bottom:.6vh}#gs span{font-size:2.200vh;color:#cfcade;line-height:1.35}\n#mp{font-size:2.800vh;margin-top:3vh;line-height:1.5;max-height:13vh;overflow:hidden}\n/* Tabu */\n#tabu{grid-template-columns:23vw 1fr 23vw}\n.t{padding:5vh 2vw;text-align:center;overflow:hidden;opacity:.55}.t.on{opacity:1}#t0{background:#c2352b}#t1{background:#1f63b5}\n.t h2{font-size:4vh}.t b{display:block;font-size:24vh;line-height:1.15;font-weight:800}.t p{font-size:2.600vh;margin-bottom:3vh}.t li{font-size:3.200vh;line-height:1.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.t .w{background:#fff;color:#1d1a2b;border-radius:1vh;font-weight:700}\n.mid{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4vh 3vw;text-align:center;min-width:0}\n.mid h1{font-size:6.500vh;line-height:1.2}.mid .s{font-size:3.200vh;line-height:1.45;color:#cfcade;margin-top:1.500vh}.mid .qr{width:46vh;height:46vh;margin:3vh 0}.mid .ad{font-size:3.200vh;font-weight:700}\n#tc{font-size:34vh;line-height:1.1;font-weight:800;letter-spacing:-.03em}.z{color:#ffcf3f}\n#tl{display:flex;flex-wrap:wrap;justify-content:center;margin-top:3vh;max-height:27vh;overflow:hidden}#tl li{font-size:3vh;padding:.8vh 1.200vw;margin:.5vh .4vw;border-radius:1vh;background:#38334d}#tl .dogru{background:#1f7a4a}#tl .tabu{background:#c2352b}#tl .pas,#tl .sure{color:#cfcade}\n/* Di\u011Fer oyunlar: solda oyun, sa\u011Fda oyuncular */\n#oda{grid-template-columns:1fr 23vw}#side{background:#292540;padding:4vh 1.600vw;overflow:hidden;min-width:0}\n#side .k{display:flex;align-items:center;margin-bottom:3vh}#side .qr{width:7.500vw;height:7.500vw;flex:none}#side .ad{font-size:2vh;margin-left:1vw;line-height:1.4;min-width:0;overflow-wrap:break-word}\n#side h2{font-size:2.600vh;margin-bottom:1vh;color:#cfcade}#side li{display:flex;justify-content:space-between;font-size:2.800vh;padding:.7vh .6vw;border-radius:.6vh}#side li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#side li b{margin-left:1vw;flex:none}#side .off{opacity:.45}#side .dn{background:#1f7a4a}\n#lg{margin-top:2.500vh}#lg li{display:block;font-size:2.400vh;padding:.5vh .6vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#cfcade}#lg .ok{color:#7fe0a8;font-weight:700}\n#main{position:relative;min-width:0;padding:4vh 3vw}#main>div{height:100%}\n#hd{position:absolute;right:3vw;top:4vh;font-size:8vh;line-height:1;font-weight:800}\n#bq{display:flex;flex-direction:column}#bn{font-size:3vh;color:#cfcade}#bs{font-size:6.600vh;line-height:1.2;flex:1;display:flex;align-items:center;padding:2vh 0}\n#ba{display:grid;grid-template-columns:1fr 1fr;grid-gap:1.400vw}#ba div{border-radius:1vw;padding:2vh 1.600vw;min-height:17vh;font-size:4.200vh;font-weight:700;display:flex;align-items:center;line-height:1.15}#ba i{font-style:normal;margin-right:1.200vw;opacity:.8}#ba u{margin-left:auto;text-decoration:none;padding-left:1vw}\n.o0{background:#c2352b}.o1{background:#1f63b5}.o2{background:#1f7a4a}.o3{background:#9a5b00}#ba .no{opacity:.28}\n#cz{display:flex;flex-direction:column;align-items:center}#cw{font-size:7vh;line-height:1.15;font-weight:800;letter-spacing:.18em;min-height:8vh;padding-right:9vw}#ci{font-size:2.800vh;color:#cfcade;margin-bottom:1.500vh}#cv{background:#fff;border-radius:1vw;width:98vh;height:73.500vh}\n#cs h1{font-size:6vh;padding-right:14vw}#cs p{font-size:3.200vh;color:#cfcade;margin:1vh 12vw 3vh 0;line-height:1.4}#pl{display:grid;grid-template-columns:repeat(4,1fr);grid-gap:1vh 1vw}#pl li{background:#38334d;border-radius:.8vh;font-size:2.900vh;padding:1.700vh 1vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#tm{display:grid;grid-template-columns:20vw 1fr;grid-gap:2.400vw}#ball{width:19vw;height:19vw;border-radius:50%;background:#c2352b;display:flex;align-items:center;justify-content:center}#num{width:13.500vw;height:13.500vw;line-height:13.500vw;border-radius:50%;background:#fff;color:#1d1a2b;text-align:center;font-size:8.500vw;font-weight:800;letter-spacing:-.04em}#num.w{font-size:2.600vw;letter-spacing:0}\n#la{font-size:3.600vh;margin-top:3vh;text-align:center;font-weight:700}#od{margin-top:4vh}#od div{font-size:2.700vh;padding:1vh 0;border-bottom:1px solid #4a4466}#od b{display:block;color:#ffcf3f}\n#bo{display:grid;grid-template-columns:repeat(10,1fr);grid-gap:.45vw}#bo i{font-style:normal;background:#38334d;border-radius:.6vw;color:#a9a3c4;font-size:2vw;font-weight:700;display:flex;align-items:center;justify-content:center}#bo .on{background:#fff;color:#1d1a2b}#bo .now{background:#c2352b;color:#fff}\n#win{position:fixed;left:0;right:0;top:32vh;background:#ffcf3f;color:#2b2100;text-align:center;padding:5vh 4vw;z-index:3}#win h1{font-size:11vh;line-height:1}#win p{font-size:6vh;margin-top:2vh;font-weight:700}\n#gn{display:flex;flex-direction:column}#gh{font-size:3vh;color:#cfcade;padding-right:12vw}#gb{font-size:6vh;line-height:1.2;font-weight:700;padding:3vh 9vw 2vh 0}#gb.hf{font-size:38vh;line-height:1;text-align:center;padding:4vh 0 2vh}#gt{font-size:3.400vh;color:#cfcade;margin-bottom:2.500vh}\n#gl{display:grid;grid-template-columns:1fr 1fr;grid-gap:1.300vh 1.200vw}#gl li{background:#38334d;border-radius:.8vw;padding:1.600vh 1.300vw;font-size:3.400vh;font-weight:700;display:flex;align-items:center;justify-content:space-between;min-width:0}#gl.cok li{font-size:2.700vh;padding:1vh 1vw}#gl span{min-width:0;overflow-wrap:break-word}#gl small{display:block;font-size:2.300vh;font-weight:400;color:#e4e0f0;margin-top:.3vh}#gl b{margin-left:1vw;flex:none}#gl .ok{background:#1f7a4a}#gl .hi{background:#ffcf3f;color:#2b2100}#gl .hi small{color:#2b2100}#gl .zz{opacity:.45;text-decoration:line-through}\n#rs{margin-top:4vh;width:36vw}#rs li{display:flex;justify-content:space-between;font-size:4.400vh;padding:1.200vh 0;border-bottom:1px solid #4a4466}#rs li:first-child{color:#ffcf3f;font-weight:700}\n</style></head><body>\n<section id=\"menu\"><div><div class=\"qr\"></div><p class=\"ad\"></p></div><div><h1>Oyunlar</h1><p class=\"mu\" id=\"ms\"></p><div id=\"gs\"></div><p id=\"mp\"></p></div></section>\n<section id=\"tabu\" class=\"hide\"><div class=\"t\" id=\"t0\"><h2>K\u0131rm\u0131z\u0131</h2><b></b><p></p><ul></ul></div>\n<div class=\"mid\"><h1 id=\"th\"></h1><div id=\"tc\"></div><p class=\"s\" id=\"ts\"></p><div class=\"qr tq\"></div><p class=\"ad tq\"></p><ul id=\"tl\"></ul></div>\n<div class=\"t\" id=\"t1\"><h2>Mavi</h2><b></b><p></p><ul></ul></div></section>\n<section id=\"oda\" class=\"hide\"><div id=\"main\"><div id=\"hd\"></div>\n<div id=\"lo\" class=\"mid\"><h1 id=\"lh\"></h1><p class=\"s\" id=\"ls\"></p><div class=\"qr lq\"></div><p class=\"ad lq\"></p><ul id=\"rs\"></ul></div>\n<div id=\"bq\"><p id=\"bn\"></p><div id=\"bs\"></div><div id=\"ba\"></div></div>\n<div id=\"cz\"><div id=\"cw\"></div><p id=\"ci\"></p><canvas id=\"cv\" width=\"960\" height=\"720\"></canvas></div>\n<div id=\"cs\"><h1 id=\"ch\"></h1><p id=\"cp\"></p><ul id=\"pl\"></ul></div>\n<div id=\"gn\"><p id=\"gh\"></p><div id=\"gb\"></div><p id=\"gt\"></p><ul id=\"gl\"></ul></div>\n<div id=\"tm\"><div><div id=\"ball\"><div id=\"num\"></div></div><p id=\"la\"></p><div id=\"od\"></div></div><div id=\"bo\"></div></div>\n</div><div id=\"side\"><div class=\"k\"><div class=\"qr\"></div><p class=\"ad\"></p></div><h2 id=\"sh\"></h2><ul id=\"sp\"></ul><ul id=\"lg\"></ul></div></section>\n<div id=\"win\" class=\"hide\"><h1></h1><p></p></div>\n<script>\nvar $ = function (i) { return document.getElementById(i); }, all = function (q) { return [].slice.call(document.querySelectorAll(q)); };\nvar g = null, w, end = 0, tick = 0, was = '', cnt = 0, seen = '', shown = 0, audio = null, voice = null, ink = [], cells = [], i;\nvar N = ['K\u0131rm\u0131z\u0131', 'Mavi'], P = ['1. \xE7inko', '2. \xE7inko', 'Tombala'], COL = ['#1d1a2b', '#d6332a', '#1f63b5', '#1f8a4c', '#f2b705', '#8a5426', '#ffffff'], WID = [7, 18, 48];\nvar GAMES = [['tabu', 'Tabu', 'Yasak kelimeleri s\xF6ylemeden anlat. 4 ki\u015Fi ve \xFCst\xFC', 'Yasak kelimeleri s\xF6ylemeden tak\u0131m\u0131na anlat.'], ['bilgi', 'Bilgi yar\u0131\u015Fmas\u0131', 'H\u0131zl\u0131 ve do\u011Fru bilen kazan\u0131r. 1 ki\u015Fi ve \xFCst\xFC', 'Soru TV\\'de, \u015F\u0131klar telefonda. H\u0131zl\u0131 bilen daha \xE7ok puan al\u0131r.'], ['ciz', '\xC7iz ve tahmin et', 'Telefonda \xE7iz, TV\\'de tahmin etsinler. 3 ki\u015Fi ve \xFCst\xFC', 'S\u0131ras\u0131 gelen telefonunda \xE7izer, di\u011Ferleri tahminini telefondan yazar.'], ['casus', 'Casus kim?', 'Yeri bilmeyen casusu bul. 4 ki\u015Fi ve \xFCst\xFC', 'Herkes ayn\u0131 yerdedir, casus yeri bilmez. Birbirinize soru sorup casusu bulun.'], ['tombala', 'Tombala', 'Ka\u011F\u0131d\u0131n telefonda, say\u0131lar TV\\'de. 2 ki\u015Fi ve \xFCst\xFC', 'TV say\u0131lar\u0131 \xE7eker, siz ka\u011F\u0131d\u0131n\u0131zda i\u015Faretlersiniz.'],\n['yalan', 'Yalan\u0131 bul', 'Yalan uydur, do\u011Fruyu bul. 3 ki\u015Fi ve \xFCst\xFC', 'Az bilinen bir soruya inand\u0131r\u0131c\u0131 bir yalan yaz\u0131n. Yalan\u0131n\u0131za inanan da do\u011Fruyu bulman\u0131z da puan getirir.'], ['yakin', 'Yak\u0131n\u0131 bul', 'En yak\u0131n say\u0131y\u0131 yazan kazan\u0131r. 2 ki\u015Fi ve \xFCst\xFC', 'Cevab\u0131 say\u0131 olan sorular. En yak\u0131n tahmin en \xE7ok puan\u0131 al\u0131r.'], ['kim', 'Kim yapar?', 'Gizlice oyla, kime \xE7\u0131kt\u0131\u011F\u0131n\u0131 g\xF6r. 4 ki\u015Fi ve \xFCst\xFC', 'Soruya en \xE7ok kim uyuyorsa onu gizlice se\xE7in. \xC7o\u011Funlukla ayn\u0131 ki\u015Fiyi se\xE7en puan al\u0131r.'], ['isim', '\u0130sim \u015Fehir', 'TV harfi \xE7eker, telefondan doldur. 2 ki\u015Fi ve \xFCst\xFC', 'TV harfi \xE7eker, be\u015F s\xFCtunu telefondan doldurursunuz. Tek bulan 20, farkl\u0131 yazan 10, ayn\u0131s\u0131n\u0131 yazan 5 puan al\u0131r.']];\nfunction el(t, x, c) { var e = document.createElement(t); e.textContent = x; if (c) e.className = c; return e; }\nfunction vis(e, on) { e.classList.toggle('hide', !on); }\nfunction beep(l, d) { try { audio = audio || new AudioContext(); l.forEach(function (f, i) { var o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + i * .15; o.type = d ? 'square' : 'sine'; o.frequency.value = f; o.connect(v); v.connect(audio.destination); v.gain.setValueAtTime(d ? .12 : .2, t); v.gain.exponentialRampToValueAtTime(.001, t + (d || .25)); o.start(t); o.stop(t + (d || .25) + .02); }); } catch (e) {} }\nfunction voices() { try { voice = speechSynthesis.getVoices().filter(function (v) { return /^tr/i.test(v.lang); })[0] || null; } catch (e) {} }\nvoices(); try { speechSynthesis.onvoiceschanged = voices; } catch (e) {}\nfunction speak(t) { if (!voice) return; try { var u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = 'tr-TR'; speechSynthesis.speak(u); } catch (e) {} }\nGAMES.forEach(function (x) { var b = document.createElement('button'); b.appendChild(el('b', x[1])); b.appendChild(el('span', x[2])); b.onclick = function () { w.send(JSON.stringify({ c: 'pick', n: x[0] })); }; $('gs').appendChild(b); });\nfor (i = 1; i <= 90; i++) { cells[i] = el('i', i); $('bo').appendChild(cells[i]); }\n['A', 'B', 'C', 'D'].forEach(function (l, i) { var d = el('div', '', 'o' + i); d.appendChild(el('i', l)); d.appendChild(el('span', '')); d.appendChild(el('u', '')); $('ba').appendChild(d); });\n\n// ---------- \xC7izim ----------\nvar cx = $('cv').getContext('2d'), lx = 0, ly = 0;\nfunction stroke(a, cont) {\n  var W = 960, H = 720, j, x = a[2] * W / 1000, y = a[3] * H / 1000;\n  cx.strokeStyle = COL[a[0]] || COL[0]; cx.lineWidth = (WID[a[1]] || 7) * .96; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath();\n  if (cont) { cx.moveTo(lx, ly); cx.lineTo(x, y); } else { cx.moveTo(x, y); cx.lineTo(x + .1, y); }\n  for (j = 4; j < a.length; j += 2) { x = a[j] * W / 1000; y = a[j + 1] * H / 1000; cx.lineTo(x, y); }\n  cx.stroke(); lx = x; ly = y;\n}\nfunction repaint(l) { cx.clearRect(0, 0, 960, 720); l.forEach(function (a) { stroke(a); }); }\n\nfunction timed() { return g && ['menu', 'lobi', 'bitti', 'ara', 'sira'].indexOf(g.phase) < 0; }\nfunction clock() {\n  if (!g || !g.game) return;\n  var big = g.game === 'tabu', e = $(big ? 'tc' : 'hd'), s = Math.ceil((timed() ? Math.max(0, end - Date.now()) : g.left || 0) / 1000), on = (timed() || g.phase === 'ara') && g.phase !== 'cevap' && g.phase !== 'son' && g.phase !== 'harf' && g.game !== 'tombala';\n  var t = !on ? '' : g.game === 'casus' ? Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) : String(s);\n  if (e.textContent !== t) e.textContent = t;\n  e.className = !on ? 'hide' : s <= 10 ? 'z' : '';\n  if (on && timed() && !(g.game === 'ciz' && g.phase === 'sec') && g.phase !== 'kontrol' && s <= 5 && s > 0 && s !== tick) beep([880]); tick = s;\n}\nsetInterval(clock, 200);\nfunction names(l) { return l.map(function (p) { return p.n; }).join(', '); }\n\nfunction tabu() {\n  var lob = g.phase === 'lobi', live = g.phase === 'tur' || g.phase === 'ara', fin = g.phase === 'bitti', win = g.score[0] > g.score[1] ? 0 : 1;\n  [0, 1].forEach(function (t) {\n    var b = $('t' + t), u = b.querySelector('ul'); b.className = 't' + (lob || (fin ? win === t : g.team === t) ? ' on' : '');\n    b.querySelector('b').textContent = g.score[t]; b.querySelector('p').textContent = lob ? '' : g.turns[t] + ' / ' + Math.max(g.rounds, g.turns[t]) + ' tur';\n    u.textContent = ''; g.players.filter(function (p) { return p.t === t; }).slice(0, 9).forEach(function (p) { u.appendChild(el('li', p.n, !lob && !fin && g.team === t && p.n === g.who ? 'w' : '')); });\n  });\n  $('th').textContent = lob ? 'Tabu' : g.phase === 'sira' ? (g.who ? 'S\u0131ra: ' + g.who : 'Anlatacak oyuncu bekleniyor') : fin ? N[win] + ' tak\u0131m kazand\u0131!' : g.phase === 'ara' ? 'Duraklat\u0131ld\u0131' : g.who + ' anlat\u0131yor';\n  $('ts').textContent = lob ? ready() : g.phase === 'sira' ? 'Telefonunda Ba\u015Fla\\'ya dokununca s\xFCre i\u015Fler' : fin ? g.score[0] + ' - ' + g.score[1] + '. Yeni oyun i\xE7in Tamam' : g.phase === 'ara' ? 'S\xFCrd\xFCrmek i\xE7in Tamam' : N[g.team] + ' tak\u0131m tahmin ediyor. Kalan pas: ' + g.pass;\n  all('.tq').forEach(function (e) { vis(e, lob); });\n  var l = $('tl'); l.textContent = ''; g.log.slice(-14).forEach(function (x) { l.appendChild(el('li', x.w + (x.r === 'dogru' ? ' +1' : x.r === 'tabu' ? ' tabu \u22121' : x.r === 'pas' ? ' pas' : ' s\xFCre bitti'), x.r)); });\n  if (g.log.length > cnt && live) { var r = g.log[g.log.length - 1].r; if (r === 'dogru') beep([660, 880]); else if (r === 'tabu') beep([140], .7); else beep([440]); }\n  if (was === 'tur' && (g.phase === 'sira' || fin)) beep(fin ? [523, 659, 784, 1047, 784, 1047] : [392, 330, 262]);\n  cnt = g.log.length;\n}\nfunction ready() { return g.need ? 'Karekodu okutup kat\u0131l\u0131n. ' + g.need : 'Herkes geldiyse ilk kat\u0131lan telefonundan ba\u015Flats\u0131n ya da kumandada Tamam\\'a bas\u0131n'; }\nfunction rank() { return g.players.slice().sort(function (a, b) { return (b.s || 0) - (a.s || 0); }); }\nfunction info() { return GAMES.filter(function (x) { return x[0] === g.game; })[0]; }\n\nfunction oda() {\n  var ph = g.phase, lob = ph === 'lobi', fin = ph === 'bitti', l = rank(), yeni = ['yalan', 'yakin', 'kim', 'isim'].indexOf(g.game) >= 0, board = fin && (g.game === 'bilgi' || g.game === 'ciz' || yeni);\n  vis($('lo'), lob || board || fin && g.game === 'casus'); vis($('bq'), g.game === 'bilgi' && !lob && !fin); vis($('cz'), g.game === 'ciz' && !lob && !fin); vis($('cs'), g.game === 'casus' && !lob && !fin); vis($('tm'), g.game === 'tombala' && !lob); vis($('gn'), yeni && !lob && !fin);\n  all('.lq').forEach(function (e) { vis(e, lob); }); $('rs').textContent = '';\n  if (lob) { $('lh').textContent = info()[1]; $('ls').textContent = info()[3] + ' ' + ready(); }\n  if (board) {\n    var top = l.length ? l[0].s : 0, ws = l.filter(function (p) { return p.s === top && top; });\n    $('lh').textContent = ws.length ? names(ws) + ' kazand\u0131!' : 'Oyun bitti'; $('ls').textContent = 'Yeni oyun i\xE7in Tamam';\n    l.slice(0, 7).forEach(function (p, i) { var li = el('li', ''); li.appendChild(el('span', i + 1 + '. ' + p.n)); li.appendChild(el('b', p.s)); $('rs').appendChild(li); });\n    if (was !== 'bitti') beep([523, 659, 784, 1047, 784, 1047]);\n  }\n  // Sa\u011F taraf\n  if (g.game === 'tombala') l = g.players.slice().sort(function (a, b) { return a.kal - b.kal; });\n  $('sh').textContent = 'Oyuncular (' + l.length + ')'; $('sp').textContent = '';\n  l.slice(0, g.game === 'ciz' && !lob ? 8 : 14).forEach(function (p) { var li = el('li', '', (p.on ? '' : 'off ') + (p.done && !lob && !fin ? 'dn' : '')); li.appendChild(el('span', p.n)); li.appendChild(el('b', g.game === 'tombala' ? (lob ? '' : p.kal ? p.kal + ' kald\u0131' : 'tamam') : lob && !p.s ? '' : p.s)); $('sp').appendChild(li); });\n  $('lg').textContent = ''; if (g.game === 'ciz' && !lob && !fin) g.log.slice().reverse().forEach(function (x) { $('lg').appendChild(el('li', x.ok ? x.n + ' bildi! +' + x.ok : x.n + ': ' + x.t, x.ok ? 'ok' : '')); });\n  if (g.game === 'bilgi' && g.q) {\n    $('bn').textContent = ph === 'ara' ? 'Duraklat\u0131ld\u0131. S\xFCrd\xFCrmek i\xE7in Tamam' : 'Soru ' + (g.idx + 1) + ' / ' + g.count; $('bs').textContent = g.q;\n    g.a.forEach(function (t, i) { var d = $('ba').children[i]; d.children[1].textContent = t; d.className = 'o' + i + (g.right >= 0 && g.right !== i ? ' no' : ''); d.children[2].textContent = g.votes ? g.votes[i] + ' ki\u015Fi' : ''; });\n    if (ph === 'cevap' && was === 'soru') beep([660, 880]);\n  }\n  if (g.game === 'ciz' && !lob && !fin) {\n    $('cw').textContent = ph === 'sec' ? '' : g.word; $('cw').style.letterSpacing = ph === 'son' ? '0' : '';\n    $('ci').textContent = ph === 'sec' ? g.who + ' kelimesini se\xE7iyor' : ph === 'son' ? 'Kelime buydu' : ph === 'ara' ? 'Duraklat\u0131ld\u0131. S\xFCrd\xFCrmek i\xE7in Tamam' : g.who + ' \xE7iziyor, tahmininizi telefondan yaz\u0131n';\n    var k = g.log.filter(function (x) { return x.ok; }).length; if (k > cnt) beep([660, 880]); cnt = k; if (ph === 'son' && was === 'ciz') beep([392, 330, 262]);\n  }\n  if (g.game === 'casus' && !lob) {\n    if (fin) { $('lh').textContent = g.res.win ? 'Casus kazand\u0131!' : 'Casus yakaland\u0131!'; $('ls').textContent = 'Casus: ' + g.res.spy + '. Yer: ' + g.res.place + '. ' + g.res.why + '. Yeni tur i\xE7in Tamam'; if (was !== 'bitti') beep([523, 659, 784, 1047]); }\n    $('ch').textContent = ph === 'oy' ? 'Casus kim? Oy verin' : ph === 'ara' ? 'Duraklat\u0131ld\u0131' : 'Aran\u0131zda bir casus var';\n    $('cp').textContent = ph === 'oy' ? 'Herkes telefonundan \u015F\xFCphelendi\u011Fi ki\u015Fiyi se\xE7sin' : ph === 'ara' ? 'S\xFCrd\xFCrmek i\xE7in Tamam' : '\u0130lk soruyu ' + g.first + ' sorsun. Cevaplayan s\u0131radaki soruyu sorar. Olas\u0131 yerler:';\n    if (!$('pl').children.length) g.places.forEach(function (p) { $('pl').appendChild(el('li', p)); });\n  }\n  if (g.game === 'tombala' && !lob) tombala();\n  if (yeni && !lob && !fin) ortak(ph);\n}\nfunction big(n) { return n >= 10000 ? String(n).replace(/\\B(?=(\\d{3})+$)/g, '.') : String(n); }\n// Yalan\u0131 bul, Yak\u0131n\u0131 bul, Kim yapar ve \u0130sim \u015Fehir ayn\u0131 d\xFCzeni kullan\u0131r: ba\u015Fl\u0131k, soru, kutular\nfunction ortak(ph) {\n  var G = g.game, l = [], tip = '', q = ph === 'ara' ? '' : g.q, head = (G === 'isim' ? 'Tur ' : 'Soru ') + (g.idx + 1) + ' / ' + g.count;\n  function row(t, r, c, s) { l.push([t, r, c, s]); }\n  if (ph === 'ara') { q = 'Duraklat\u0131ld\u0131'; tip = 'S\xFCrd\xFCrmek i\xE7in Tamam'; }\n  else if (G === 'yakin') {\n    if (ph === 'soru') tip = 'Tahmininizi telefondan yaz\u0131n (' + g.unit + ')';\n    else { tip = 'Do\u011Fru cevap: ' + big(g.right) + ' ' + g.unit; g.rows.slice(0, 12).forEach(function (r, i) { row(r.n + ': ' + big(r.v), r.w ? '+' + r.w : '', i ? '' : 'hi'); }); }\n  } else if (G === 'yalan') {\n    tip = ph === 'yaz' ? 'Herkes telefonuna inand\u0131r\u0131c\u0131 bir yalan yazs\u0131n' : ph === 'sec' ? 'Do\u011Frusu hangisi? Telefondan se\xE7in' : 'Ye\u015Fil olan do\u011Fru';\n    g.list.forEach(function (o) { var s = ph !== 'cevap' ? '' : (o.ok ? '' : o.by.length ? 'Uyduran: ' + o.by.join(', ') : 'Haz\u0131r yalan') + (o.who.length ? (o.ok ? '' : '. ') + 'Se\xE7en: ' + o.who.join(', ') : ''); row(o.t, '', o.ok ? 'ok' : '', s); });\n  } else if (G === 'kim') {\n    if (ph === 'soru') tip = 'Telefondan gizlice se\xE7in, kendinizi de se\xE7ebilirsiniz'; else { tip = g.rows.length ? '' : 'Kimse oy vermedi'; g.rows.slice(0, 12).forEach(function (r) { row(r.n, r.c + ' oy', r.top ? 'hi' : ''); }); }\n  } else {\n    q = g.letter; tip = ph === 'harf' ? 'Haz\u0131rlan\u0131n' : ph === 'yaz' ? (g.ended ? g.ended + ' bitirdi, son saniyeler!' : g.cats.join(', ')) : 'Yanl\u0131\u015F buldu\u011Funuza telefondan itiraz edin';\n    if (ph === 'kontrol') { q = g.cats[g.cat] + ' (' + g.letter + ')'; if (!g.rows.length) tip = 'Kimse yazmad\u0131'; g.rows.slice(0, 16).forEach(function (r) { row(r.t, r.w ? '+' + r.w : '0', r.w ? '' : 'zz', r.n + (r.x ? ', ' + r.x + ' itiraz' : '')); }); }\n  }\n  $('gh').textContent = head; $('gb').textContent = q; $('gb').className = G === 'isim' && (ph === 'harf' || ph === 'yaz') ? 'hf' : ''; $('gt').textContent = tip; $('gt').style.textAlign = $('gb').className ? 'center' : '';\n  $('gl').textContent = ''; $('gl').className = l.length > 8 ? 'cok' : '';\n  l.forEach(function (r) { var li = el('li', '', r[2]), s = el('span', r[0]); if (r[3]) s.appendChild(el('small', r[3])); li.appendChild(s); if (r[1]) li.appendChild(el('b', r[1])); $('gl').appendChild(li); });\n  if (ph !== was && (ph === 'cevap' || ph === 'sec')) beep([660, 880]);\n  if (ph === 'harf' && was !== 'harf') { beep([523, 784]); speak(g.letter); }\n  if (G === 'isim' && ph === 'kontrol' && was === 'yaz') beep([392, 330, 262]);\n}\nfunction tombala() {\n  var d = g.drawn, n = d[d.length - 1], i, t = -1;\n  for (i = 1; i <= 90; i++) { var k = i === n ? 'now' : d.indexOf(i) >= 0 ? 'on' : ''; if (cells[i].className !== k) cells[i].className = k; }\n  $('num').className = n ? '' : 'w'; $('num').textContent = n || 'Haz\u0131r';\n  if (d.length > shown) { beep([660]); speak(String(n)); } shown = d.length;\n  $('la').textContent = g.phase === 'bitti' ? 'Oyun bitti' : g.phase === 'ara' ? 'Duraklat\u0131ld\u0131' : d.slice(-6, -1).reverse().join('  ');\n  $('od').textContent = ''; P.forEach(function (x, i) { var r = el('div', x); r.appendChild(el('b', g.won[i] ? g.won[i].join(', ') : '')); $('od').appendChild(r); if (g.fresh[i]) t = i; });\n  var key = t < 0 ? '' : t + ':' + g.won[t].join(); vis($('win'), t >= 0 && g.phase !== 'bitti');\n  if (t >= 0) { $('win').children[0].textContent = P[t] + '!'; $('win').children[1].textContent = g.won[t].join(', '); if (key !== seen) { beep(t === 2 ? [523, 659, 784, 1047, 784, 1047] : [523, 659, 784]); speak(P[t].replace('1.', 'birinci').replace('2.', 'ikinci') + '. ' + g.won[t].join(', ')); } }\n  seen = key;\n}\nfunction draw() {\n  vis($('menu'), !g.game); vis($('tabu'), g.game === 'tabu'); vis($('oda'), g.game && g.game !== 'tabu'); if (g.game !== 'tombala' || g.phase === 'lobi') vis($('win'), false);\n  if (!g.game) { var h = g.players.filter(function (p) { return p.host; })[0]; $('ms').textContent = h ? h.n + ' telefonundan oyunu se\xE7sin' : 'Karekodu telefonla okutup kat\u0131l\u0131n'; $('mp').textContent = g.players.length ? 'Kat\u0131lanlar: ' + names(g.players) : ''; }\n  else if (g.game === 'tabu') tabu(); else oda();\n  clock(); was = g.phase;\n}\n(function open() {\n  w = new WebSocket('ws://' + location.host + '/ws');\n  w.onopen = function () { w.send('{\"oyun\":\"tv\"}'); };\n  w.onmessage = function (e) {\n    var m = JSON.parse(e.data);\n    if (m.qr) { all('.qr').forEach(function (x) { x.innerHTML = m.qr; }); all('.ad').forEach(function (x) { x.textContent = m.addr; }); }\n    if (m.ink) repaint(m.ink);\n    if (m.line) stroke(m.line, m.k);\n    if (m.g) { if (!g || g.game !== m.g.game) { cnt = 0; was = ''; } g = m.g; if (g.drawn && g.drawn.length < shown) shown = 0; end = Date.now() + (g.left || 0); draw(); }\n  };\n  w.onclose = function () { setTimeout(open, 1500); };\n})();\n</script></body></html>\n";
  }
});

// src/oyun.html
var require_oyun2 = __commonJS({
  "src/oyun.html"(exports2, module2) {
    module2.exports = "<!DOCTYPE html>\n<html lang=\"tr\"><head><meta charset=\"utf-8\"><title>Oyunlar</title>\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#1d1a2b\">\n<style>\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html{background:#1d1a2b}\nbody{margin:0 auto;max-width:560px;min-height:100dvh;color:#fff;font:17px/1.4 system-ui,-apple-system,sans-serif;padding:calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 16px);display:flex;flex-direction:column}\n[hidden]{display:none!important}h1,p{margin:0}h1{font-size:28px;line-height:1.2}\nbutton,input{font:inherit;border:0;border-radius:12px;min-height:52px;padding:0 14px;margin:0;min-width:0}button{background:#38334d;color:#fff;font-weight:650;touch-action:manipulation;user-select:none;-webkit-user-select:none}button:active{opacity:.6}button:disabled{opacity:.45}button:focus-visible,input:focus-visible{outline:3px solid #ffcf3f}\ninput{background:#fff;color:#1d1a2b;font-size:20px;width:100%}.go{background:#ffcf3f;color:#2b2100}[aria-pressed=true]{background:#fff;color:#1d1a2b}\n.b,#play{display:flex;flex-direction:column;gap:12px}#play{flex:1}.r{display:flex;gap:8px}.r button{flex:1;padding:0 6px}.mu{color:#cfcade;font-size:15px}\n#top{display:flex;align-items:center;justify-content:space-between;gap:10px;border-radius:12px;padding:10px 14px;font-weight:700;background:#38334d;min-height:48px}#top.k0,.k0{background:#c2352b}#top.k1,.k1{background:#1f63b5}#tm{font-size:24px;font-variant-numeric:tabular-nums}\n#big{flex:1;display:flex;flex-direction:column;justify-content:center;text-align:center;gap:10px;min-height:130px}\n#card{background:#fff;color:#1d1a2b;border-radius:14px;overflow:hidden;text-align:center}#card h1{padding:18px 10px;background:#ffcf3f;overflow-wrap:break-word}#card p{font-size:23px;font-weight:650;padding:9px;border-top:1px solid #e6e2ef}\n#act{display:flex;gap:10px}#act button{min-height:84px;font-size:22px;flex:1}#ok{background:#1f7a4a;flex:2!important}#ta{background:#c2352b}\n#tl{display:grid;grid-template-columns:1fr 1fr;gap:10px}#tl>div{border-radius:12px;padding:10px 14px;min-height:80px;overflow-wrap:anywhere}#tl b{display:block}\n#gs button{text-align:left;padding:12px 16px}#gs small{display:block;color:#cfcade;font-weight:400;font-size:14px}\n#qa{display:grid;gap:10px;flex:1;grid-auto-rows:minmax(72px,1fr)}#qa button{font-size:20px;text-align:left;padding:10px 16px}#qa button:disabled{opacity:.3}#qa .me{opacity:1!important;box-shadow:0 0 0 4px #fff}#qa .ri{opacity:1!important}\n.o0{background:#c2352b}.o1{background:#1f63b5}.o2{background:#1f7a4a}.o3{background:#9a5b00}\n#cv{width:100%;aspect-ratio:4/3;background:#fff;border-radius:12px;touch-action:none;display:block}#co button{min-height:44px;border:3px solid #6b6590}#co button[aria-pressed=true]{border-color:#fff;background:var(--c)}#co button{background:var(--c)}\n#gz{text-align:center;font-size:32px;font-weight:800;letter-spacing:.16em;overflow-wrap:anywhere}\n#sec{min-height:130px;font-size:22px;line-height:1.35;padding:14px;touch-action:none;-webkit-touch-callout:none}#sec.op{background:#fff;color:#1d1a2b}\n#ye{display:grid;grid-template-columns:1fr 1fr;gap:8px}#ye button{min-height:44px;font-size:15px;font-weight:500}#ye .x{opacity:.35;text-decoration:line-through}\n.card{background:#fff;border-radius:10px;padding:6px;display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:3px}\n.card div,.card button{aspect-ratio:3/4;min-height:0;padding:0;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:clamp(17px,5.400vw,30px);font-weight:800;color:#1d1a2b;background:#f1eef8}.card div{background:#c9c3dc}.card .m{background:#c2352b;color:#fff;border-radius:50%}.card .f{box-shadow:0 0 0 2px #ffcf3f}.card .no{animation:s .3s}@keyframes s{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}\n#gq{font-size:22px;font-weight:700;line-height:1.3}#gl button{text-align:left;padding:10px 16px;min-height:56px;font-size:18px}#gl button:disabled{opacity:.5}#gl .ok{background:#1f7a4a;opacity:1!important}#gl .me{box-shadow:0 0 0 3px #fff;opacity:1!important}#gl small{display:block;font-weight:400;font-size:14px;color:#e4e0f0}#gl .zz{text-decoration:line-through;opacity:.5}\n#is label{display:block;font-size:15px;color:#cfcade}#is input{display:block;margin-top:4px;width:100%;min-height:48px}#gl [aria-pressed=true]{opacity:1}#gl [aria-pressed=true] small{color:#1d1a2b}#is .no{box-shadow:0 0 0 3px #c2352b}\n#pz p{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid #4a4466}#pz b{color:#ffcf3f;text-align:right}\nlabel{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}label input{width:26px;min-height:26px;accent-color:#ffcf3f;flex:none}\n#bo{border-top:1px solid #4a4466;padding-top:14px;margin-top:4px}\n</style></head><body>\n<form id=\"in\" class=\"b\"><h1>Oyunlar</h1><p>Ad\u0131n\u0131z\u0131 yaz\u0131p kat\u0131l\u0131n.</p><input id=\"nm\" maxlength=\"14\" placeholder=\"Ad\u0131n\u0131z\" autocomplete=\"given-name\" enterkeyhint=\"go\"><button class=\"go\">Kat\u0131l</button></form>\n<div id=\"play\" hidden><div id=\"top\"><span id=\"tt\"></span><span id=\"tm\"></span></div>\n<div id=\"big\"><h1 id=\"st\" role=\"status\"></h1><p id=\"sb\" class=\"mu\"></p></div>\n<div id=\"tabu\" class=\"b\"><div id=\"card\" hidden></div><div id=\"act\"><button id=\"pa\">Pas</button><button id=\"ok\">Do\u011Fru</button><button id=\"ta\">TABU!</button></div><button id=\"go\" class=\"go\">Ba\u015Fla</button><div id=\"lob\" class=\"b\"><div id=\"tl\"></div><button id=\"sw\">Tak\u0131m de\u011Fi\u015Ftir</button></div></div>\n<div id=\"qa\"></div>\n<div id=\"ciz\" class=\"b\"><div id=\"ch\" class=\"b\"></div><div id=\"dr\" class=\"b\"><h1 id=\"wo\" style=\"text-align:center\"></h1><canvas id=\"cv\" width=\"1000\" height=\"750\"></canvas><div class=\"r\" id=\"co\"></div><div class=\"r\" id=\"wi\"></div><div class=\"r\"><button id=\"un\">Geri al</button><button id=\"cl\">Temizle</button></div></div>\n<form id=\"gf\" class=\"b\"><div id=\"gz\"></div><p id=\"gn\" class=\"mu\" role=\"status\"></p><input id=\"gi\" maxlength=\"30\" placeholder=\"Tahmininiz\" autocomplete=\"off\" autocorrect=\"off\" enterkeyhint=\"send\"><button class=\"go\">G\xF6nder</button></form></div>\n<div id=\"casus\" class=\"b\"><button id=\"sec\"></button><div id=\"vo\" class=\"b\"></div><p class=\"mu\" id=\"yt\"></p><div id=\"ye\"></div><button id=\"ys\"></button></div>\n<div id=\"tom\" class=\"b\"><div id=\"wn\" class=\"go\" style=\"border-radius:12px;padding:12px;text-align:center;font-weight:700\"></div><div id=\"cards\" class=\"b\"></div><div id=\"tk\" class=\"b\"><p class=\"mu\">Ka\xE7 ka\u011F\u0131tla oynayacaks\u0131n\u0131z?</p><div class=\"r\" id=\"ct\"></div><button id=\"cc\">Ka\u011F\u0131d\u0131m\u0131 de\u011Fi\u015Ftir</button></div><div id=\"pz\"></div><div><label>\xC7\u0131kan say\u0131lar\u0131 kendisi i\u015Faretlesin<input type=\"checkbox\" id=\"au\"></label><label>Say\u0131lar\u0131 bu telefon sesli okusun<input type=\"checkbox\" id=\"vc\"></label></div></div>\n<div id=\"gen\" class=\"b\"><p id=\"gq\"></p><p id=\"gu\" class=\"mu\" role=\"status\"></p><form id=\"fo\" class=\"b\"><input id=\"fi\" autocomplete=\"off\" autocorrect=\"off\" enterkeyhint=\"send\"><button class=\"go\">G\xF6nder</button></form><form id=\"is\" class=\"b\"><button class=\"go\">Bitirdim</button></form><div id=\"gl\" class=\"b\"></div><button id=\"gk\" class=\"go\">Tamam</button></div>\n<div id=\"bo\" class=\"b\"><div id=\"gs\" class=\"b\"></div><div id=\"op\" class=\"b\"></div><button id=\"tg\"></button><button id=\"sk\"></button><div class=\"r\"><button id=\"nw\">Ba\u015Ftan ba\u015Flat</button><button id=\"mn\">Oyunu de\u011Fi\u015Ftir</button></div></div></div>\n<script>\nconst $ = i => document.getElementById(i), N = ['K\u0131rm\u0131z\u0131', 'Mavi'], P = ['1. \xE7inko', '2. \xE7inko', 'Tombala'], COL = ['#1d1a2b', '#d6332a', '#1f63b5', '#1f8a4c', '#f2b705', '#8a5426', '#ffffff'], WID = [7, 18, 48];\nconst GAMES = [['tabu', 'Tabu', 'Yasak kelimeleri s\xF6ylemeden anlat. 4 ki\u015Fi ve \xFCst\xFC'], ['bilgi', 'Bilgi yar\u0131\u015Fmas\u0131', 'H\u0131zl\u0131 ve do\u011Fru bilen kazan\u0131r. 1 ki\u015Fi ve \xFCst\xFC'], ['ciz', '\xC7iz ve tahmin et', 'Sen \xE7iz, di\u011Ferleri TV\\'den tahmin etsin. 3 ki\u015Fi ve \xFCst\xFC'], ['casus', 'Casus kim?', 'Yeri bilmeyen casusu bulun. 4 ki\u015Fi ve \xFCst\xFC'], ['tombala', 'Tombala', 'Ka\u011F\u0131t telefonda, say\u0131lar TV\\'de. 2 ki\u015Fi ve \xFCst\xFC'],\n  ['yalan', 'Yalan\u0131 bul', 'Yalan uydur, do\u011Fruyu bul. 3 ki\u015Fi ve \xFCst\xFC'], ['yakin', 'Yak\u0131n\u0131 bul', 'En yak\u0131n say\u0131y\u0131 yazan kazan\u0131r. 2 ki\u015Fi ve \xFCst\xFC'], ['kim', 'Kim yapar?', 'Gizlice oyla, kime \xE7\u0131kt\u0131\u011F\u0131n\u0131 g\xF6r. 4 ki\u015Fi ve \xFCst\xFC'], ['isim', '\u0130sim \u015Fehir', 'TV harfi \xE7eker, telefondan doldur. 2 ki\u015Fi ve \xFCst\xFC']];\nconst get = k => { try { return localStorage[k] || ''; } catch (e) { return ''; } }, put = (k, v) => { try { localStorage[k] = v; } catch (e) {} };\nlet id = get('oid'), name = get('oad'), w = null, g = null, me = null, end = 0, full = false, was = '', seen = -1, said = 0, sig = '', told = '', ink = [], col = 0, wid = 0, guess = false, struck = new Set();\nif (!id) { id = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''); put('oid', id); }\nconst send = o => { if (w && w.readyState === 1) w.send(JSON.stringify(o)); };\nconst mk = (t, x, c) => { const e = document.createElement(t); e.textContent = x; if (c) e.className = c; return e; };\nconst btn = (x, f, on, c) => { const b = mk('button', x, c); b.type = 'button'; if (on !== undefined) b.setAttribute('aria-pressed', !!on); b.onclick = f; return b; };\nconst speak = t => { if (!$('vc').checked) return; try { const u = new SpeechSynthesisUtterance(t); u.lang = 'tr-TR'; speechSynthesis.speak(u); } catch (e) {} };\nfunction open() {\n  if (!name || full || w && w.readyState < 2) return;\n  const c = w = new WebSocket('ws://' + location.host + '/ws');\n  c.onopen = () => c.send(JSON.stringify({ oyun: 'ben', id, name }));\n  c.onmessage = e => {\n    const m = JSON.parse(e.data);\n    if (m.full) { full = true; $('st').textContent = 'Oyun dolu'; return; }\n    if (m.ink) { ink = m.ink; repaint(); }\n    if (m.g) { if (g && g.game !== m.g.game) { was = ''; sig = ''; scrollTo(0, 0); } g = m.g; me = m.me; end = Date.now() + (g.left || 0); draw(); was = g.phase; }\n  };\n  c.onclose = () => { if (!full) { $('big').hidden = false; $('sb').textContent = 'TV ba\u011Flant\u0131s\u0131 koptu, yeniden deneniyor'; setTimeout(open, 1500); } };\n  $('in').hidden = true; $('play').hidden = false; if (!g) { ['tabu', 'qa', 'ciz', 'casus', 'tom', 'gen', 'bo'].forEach(i => $(i).hidden = true); $('st').textContent = 'Ba\u011Flan\u0131yor'; }\n}\ndocument.addEventListener('visibilitychange', () => { if (!document.hidden) open(); });\nconst live = () => g && !['menu', 'lobi', 'bitti', 'ara', 'sira'].includes(g.phase);\nfunction clock() {\n  if (!g || !g.game) return $('tm').textContent = '';\n  const s = Math.ceil((live() ? Math.max(0, end - Date.now()) : g.left || 0) / 1000), t = live() || g.phase === 'ara';\n  $('tm').textContent = g.game === 'tombala' ? '' : t && g.phase !== 'cevap' && g.phase !== 'son' && g.phase !== 'harf' ? (g.game === 'casus' ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s) : g.game === 'tabu' && g.phase !== 'lobi' ? g.score.join(' - ') : me.s ? me.s + ' puan' : '';\n}\nsetInterval(clock, 200);\nfunction say(a, b) { $('big').hidden = !a; $('st').textContent = a || ''; $('sb').textContent = b || ''; }\n\nfunction draw() {\n  const p = g.phase, lob = p === 'lobi', G = g.game;\n  $('top').className = G === 'tabu' ? 'k' + me.team : ''; $('tt').textContent = me.name + (G === 'tabu' ? ', ' + N[me.team] + ' tak\u0131m' : ''); clock();\n  $('tabu').hidden = G !== 'tabu'; $('qa').hidden = G !== 'bilgi' || lob || p === 'bitti' || p === 'ara'; $('ciz').hidden = G !== 'ciz' || lob || p === 'bitti'; $('casus').hidden = G !== 'casus' || !me.in; $('tom').hidden = G !== 'tombala'; $('gen').hidden = !['yalan', 'yakin', 'kim', 'isim'].includes(G) || lob || p === 'bitti' || p === 'ara';\n  if (!G) say(me.host ? 'Oyunu se\xE7in' : 'Oyun se\xE7ilmesi bekleniyor', g.players.length + ' ki\u015Fi kat\u0131ld\u0131');\n  else if (lob) say(g.need ? 'Oyuncular bekleniyor' : me.host ? 'Herkes geldiyse ba\u015Flat\u0131n' : 'Ba\u015Flamas\u0131 bekleniyor', g.need || GAMES.find(x => x[0] === G)[1] + ', ' + g.players.length + ' oyuncu');\n  else if (p === 'ara') say('Duraklat\u0131ld\u0131', 'Ba\u015Flatan ki\u015Fi s\xFCrd\xFCrebilir');\n  ({ tabu, bilgi, ciz, casus, tombala, yalan: ortak, yakin: ortak, kim: ortak, isim: ortak }[G] || (() => {}))(p, lob);\n  // Kurucunun d\xFC\u011Fmeleri; anlatan ya da \xE7izen ki\u015Finin ekran\u0131n\u0131 kalabal\u0131kla\u015Ft\u0131rmaz\n  const busy = live() && (G === 'tabu' && me.role === 'anlatan' || G === 'ciz' && me.draw);\n  $('bo').hidden = !me.host || busy; if (!me.host) return;\n  $('gs').hidden = !!G; if (!G && !$('gs').children.length) $('gs').append(...GAMES.map(x => { const b = btn(x[1], () => send({ c: 'pick', n: x[0] })); b.append(mk('small', x[2])); return b; }));\n  $('op').replaceChildren(...(g.opts || []).flatMap(o => { const r = mk('div', '', 'r'); r.append(...o.l.map(n => btn(n + o.u, () => send({ c: 'opt', k: o.k, n }), n === o.v))); return [mk('p', o.t, 'mu'), r]; }));\n  $('tg').hidden = !G || p === 'sira'; $('tg').disabled = lob && !!g.need; $('tg').className = live() ? '' : 'go'; $('tg').textContent = lob ? 'Oyunu ba\u015Flat' : p === 'ara' ? 'S\xFCrd\xFCr' : p === 'bitti' ? 'Yeni oyun' : 'Duraklat';\n  $('sk').hidden = !g.skip || p === 'ara'; $('sk').textContent = g.skip || ''; $('mn').hidden = !G; $('nw').hidden = !G || lob || p === 'bitti';\n}\n\nfunction tabu(p, lob) {\n  const r = me.role, tur = p === 'tur', win = g.score[0] > g.score[1] ? 0 : 1, c = tur && me.card;\n  $('card').hidden = !c;\n  if (c && seen !== me.cn) { $('card').replaceChildren(mk('h1', c.w), ...c.no.map(x => mk('p', x))); if (r === 'anlatan') scrollTo(0, 0); }\n  seen = c ? me.cn : -1;\n  if (c) say(); else if (tur) say('Tahmin edin!', g.who + ' anlat\u0131yor, siz ba\u011F\u0131rarak tahmin edin');\n  else if (p === 'bitti') say(win === me.team ? 'Kazand\u0131n\u0131z!' : N[win] + ' tak\u0131m kazand\u0131');\n  else if (p === 'sira') say(r === 'anlatan' ? 'S\u0131ra sizde!' : 'S\u0131ra: ' + (g.who || 'bekleniyor'), r === 'anlatan' ? 'Kelimeyi tak\u0131m\u0131n\u0131za anlat\u0131n, alttaki yasak kelimeleri s\xF6ylemeyin. Haz\u0131r olunca ba\u015Flay\u0131n.' : r === 'rakip' ? 'Rakip anlatacak. Yasak kelimeyi s\xF6ylerse TABU!\\'ya basacaks\u0131n\u0131z.' : 'Tak\u0131m\u0131n\u0131z tahmin edecek');\n  $('act').hidden = !c; $('pa').hidden = $('ok').hidden = r !== 'anlatan'; $('ta').hidden = r !== 'rakip'; $('pa').disabled = !g.pass; $('pa').textContent = 'Pas (' + g.pass + ')';\n  $('go').hidden = !(p === 'sira' && r === 'anlatan'); $('lob').hidden = !lob && p !== 'bitti';\n  $('tl').replaceChildren(...[0, 1].map(t => { const d = mk('div', '', 'k' + t); d.append(mk('b', N[t]), mk('span', g.players.filter(x => x.t === t).map(x => x.n).join(', ') || 'Kimse yok')); return d; }));\n}\nconst place = () => { const l = g.players.slice().sort((a, b) => b.s - a.s), i = l.findIndex(x => x.no === me.no); return l.length && me.s ? (l.findIndex(x => x.s === me.s) + 1) + '. oldunuz' : 'Oyun bitti'; };\nfunction bilgi(p) {\n  if (p === 'bitti') return say(place(), (me.s || 0) + ' puan');\n  if (p !== 'soru' && p !== 'cevap') return;\n  const open = p === 'soru' && me.pick < 0;\n  if (p === 'cevap') say(me.gain ? 'Do\u011Fru! +' + me.gain : me.pick < 0 ? 'Cevap vermediniz' : 'Yanl\u0131\u015F'); else if (open) say(); else say('Cevab\u0131n\u0131z al\u0131nd\u0131', 'Di\u011Ferleri bekleniyor');\n  $('qa').replaceChildren(...g.a.map((t, i) => { const b = btn('ABCD'[i] + '  ' + t, () => send({ c: 'cevap', n: i, q: g.idx }), undefined, 'o' + i + (i === me.pick ? ' me' : '') + (i === g.right ? ' ri' : '')); b.disabled = !open; return b; }));\n}\n\n// ---------- \xC7izim ----------\nconst cx = $('cv').getContext('2d'); let cur = null, buf = [], cont = false, lx = 0, ly = 0;\nfunction stroke(a, k) {\n  cx.strokeStyle = COL[a[0]]; cx.lineWidth = WID[a[1]]; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath(); let x = a[2], y = a[3] * .75;\n  if (k) { cx.moveTo(lx, ly); cx.lineTo(x, y); } else { cx.moveTo(x, y); cx.lineTo(x + .1, y); }\n  for (let i = 4; i < a.length; i += 2) cx.lineTo(x = a[i], y = a[i + 1] * .75);\n  cx.stroke(); lx = x; ly = y;\n}\nfunction repaint() { cx.clearRect(0, 0, 1000, 750); ink.forEach(a => stroke(a)); }\nconst at = e => { const r = $('cv').getBoundingClientRect(), f = (v, a, s) => Math.max(0, Math.min(1000, Math.round((v - a) / s * 1000))); return [f(e.clientX, r.left, r.width), f(e.clientY, r.top, r.height)]; };\nfunction flush() { if (buf.length) { send({ c: 'ink', s: [col, wid, ...buf.splice(0, 300)], k: cont }); cont = true; } }\n$('cv').onpointerdown = e => { if (g.phase !== 'ciz' || cur !== null) return; e.preventDefault(); cur = e.pointerId; try { $('cv').setPointerCapture(cur); } catch (x) {} cont = false; buf = at(e); stroke([col, wid, ...buf]); };\n$('cv').onpointermove = e => { if (e.pointerId !== cur) return; const q = at(e); if (Math.abs(q[0] - lx) + Math.abs(q[1] * .75 - ly) < 4) return; buf.push(...q); stroke([col, wid, ...q], true); };\n$('cv').onpointerup = $('cv').onpointercancel = e => { if (e.pointerId === cur) { flush(); cur = null; } };\nsetInterval(flush, 60);\nfunction tools() {\n  $('co').replaceChildren(...COL.map((c, i) => { const b = btn('', () => { flush(); col = i; tools(); }, i === col); b.style.setProperty('--c', c); b.setAttribute('aria-label', ['Siyah', 'K\u0131rm\u0131z\u0131', 'Mavi', 'Ye\u015Fil', 'Sar\u0131', 'Kahverengi', 'Silgi'][i]); if (i === 6) { b.textContent = 'Silgi'; b.style.cssText += 'color:#1d1a2b;font-size:13px;flex:1.5'; } return b; }));\n  $('wi').replaceChildren(...['\u0130nce', 'Orta', 'Kal\u0131n'].map((t, i) => btn(t, () => { flush(); wid = i; tools(); }, i === wid)));\n}\ntools();\nfunction ciz(p) {\n  if (p === 'bitti') return say(place(), (me.s || 0) + ' puan');\n  if (p === 'sec' && was !== 'sec') { ink = []; repaint(); cur = null; buf = []; $('gi').value = ''; if (me.draw) scrollTo(0, 0); }\n  const d = me.draw;\n  if (p === 'sec') say(d ? 'S\u0131ra sizde, kelime se\xE7in' : g.who + ' \xE7izecek', d ? 'Yaz\u0131 ve rakam \xE7izmek yok' : '\xC7izim TV\\'de \xE7\u0131kacak');\n  else if (p === 'son') say('Kelime: ' + g.word); else if (p === 'ciz') say();\n  $('ch').hidden = !(p === 'sec' && d); if (me.choice) $('ch').replaceChildren(...me.choice.map((x, i) => btn(x, () => send({ c: 'sec', n: i }), undefined, 'go')));\n  $('dr').hidden = !(p === 'ciz' && d); $('wo').textContent = me.word;\n  $('gf').hidden = !(p === 'ciz' && !d); if ($('gf').hidden) return;\n  $('gz').textContent = g.word; $('gi').hidden = $('gf').lastElementChild.hidden = me.knew;\n  $('gn').textContent = me.knew ? 'Bildiniz! Di\u011Ferleri bekleniyor.' : me.close ? '\"' + me.close + '\" \xE7ok yak\u0131n!' : '\xC7izim TV\\'de, ' + g.who + ' \xE7iziyor';\n}\n$('gf').onsubmit = e => { e.preventDefault(); const t = $('gi').value.trim(); if (t) send({ c: 'tahmin', t }); $('gi').value = ''; $('gi').focus(); };\n$('un').onclick = () => { flush(); send({ c: 'undo' }); }; $('cl').onclick = () => { buf = []; send({ c: 'wipe' }); };\n\n// ---------- Casus: kart bas\u0131l\u0131 tutunca a\xE7\u0131l\u0131r, yan\u0131n\u0131zdaki g\xF6remesin ----------\nfunction face(on) { $('sec').className = on ? 'op' : ''; $('sec').textContent = !on ? 'Kart\u0131n\u0131z\u0131 g\xF6rmek i\xE7in bas\u0131l\u0131 tutun' : me.spy ? 'CASUS S\u0130ZS\u0130N\u0130Z. Yeri anlamaya \xE7al\u0131\u015F\u0131n, belli etmeyin.' : 'Yer: ' + me.place; }\n$('sec').onpointerdown = e => { e.preventDefault(); face(true); }; ['pointerup', 'pointercancel', 'pointerleave'].forEach(x => $('sec').addEventListener(x, () => face(false))); $('sec').oncontextmenu = e => e.preventDefault();\nfunction casus(p) {\n  if (p === 'bitti') return say(g.res.win ? 'Casus kazand\u0131!' : 'Casus yakaland\u0131!', 'Casus: ' + g.res.spy + '. Yer: ' + g.res.place + '. ' + g.res.why);\n  if (p === 'lobi') return;\n  if (!me.in) return say('Oyun s\xFCr\xFCyor', 'Sonraki tura kat\u0131lacaks\u0131n\u0131z');\n  if (p === 'oyun' && was !== 'oyun' && was !== 'ara') { struck.clear(); guess = false; face(false); }\n  if (p === 'oy') say('Casus kim?', me.vote ? 'Oyunuz al\u0131nd\u0131, de\u011Fi\u015Ftirebilirsiniz' : '\u015E\xFCphelendi\u011Finiz ki\u015Fiye dokunun'); else if (p === 'oyun') say('\u0130lk soru: ' + g.first, 'Yer hakk\u0131nda birbirinize soru sorun');\n  $('vo').hidden = p !== 'oy'; $('vo').replaceChildren(...g.players.filter(x => x.in && x.no !== me.no).map(x => btn(x.n, () => send({ c: 'oy', n: x.no }), x.no === me.vote)));\n  places();\n}\nfunction places() {\n  $('yt').textContent = guess ? 'Hangi yerdesiniz? Yanl\u0131\u015F bilirseniz kaybedersiniz.' : 'Olas\u0131 yerler. Eledi\u011Finize dokunup \xE7izebilirsiniz.';\n  $('ye').replaceChildren(...g.places.map((x, i) => btn(x, () => { if (guess) { if (confirm('Tahmininiz: ' + x + '. Emin misiniz?')) send({ c: 'yer', n: i }); } else { struck.has(i) ? struck.delete(i) : struck.add(i); places(); } }, undefined, struck.has(i) && !guess ? 'x' : '')));\n  $('ys').textContent = guess ? 'Vazge\xE7' : 'Casus benim, yeri tahmin edece\u011Fim';\n}\n$('ys').onclick = () => { if (!me.spy) return alert('Casus siz de\u011Filsiniz.'); guess = !guess; places(); };\n\nfunction tombala(p, lob) {\n  const d = g.drawn, n = d[d.length - 1], wait = !lob && !me.play;\n  if (p === 'oyun') say(wait ? 'Oyun s\xFCr\xFCyor' : n ? String(n) : 'Ba\u015Fl\u0131yor', wait ? 'Sonraki oyuna kat\u0131lacaks\u0131n\u0131z' : d.length > 1 ? '\xD6ncekiler: ' + d.slice(-7, -1).reverse().join(', ') : 'Ka\u011F\u0131d\u0131n\u0131zda varsa dokunun');\n  if (p === 'bitti') say('Oyun bitti');\n  if (d.length > said && n) speak(String(n)); said = d.length;\n  const t = g.fresh.lastIndexOf(true), won = t >= 0 && !lob ? P[t] + ': ' + g.won[t].join(', ') : ''; $('wn').hidden = !won; $('wn').textContent = won;\n  if (won && won !== told) speak(won.replace('1.', 'birinci').replace('2.', 'ikinci')); told = won;\n  const k = JSON.stringify([me.cards, me.marks]);\n  if (k !== sig) {\n    sig = k; const s = new Set(me.marks);\n    $('cards').replaceChildren(...me.cards.map(c => { const e = mk('div', '', 'card'); c.forEach(r => { const f = r.every(x => !x || s.has(x)); r.forEach(x => { if (!x) return e.append(mk('div', '')); const b = btn(x, () => { if (g.drawn.includes(x)) { b.classList.add('m'); send({ c: 'mark', n: x }); } else { b.classList.remove('no'); b.offsetWidth; b.classList.add('no'); } }, s.has(x), (s.has(x) ? 'm' : '') + (f ? ' f' : '')); e.append(b); }); }); return e; }));\n  }\n  $('cards').hidden = wait; $('tk').hidden = !lob; $('pz').hidden = lob;\n  $('ct').replaceChildren(...[1, 2, 3].map(n => btn(n + ' ka\u011F\u0131t', () => send({ c: 'cards', n }), n === me.count)));\n  $('pz').replaceChildren(...P.map((x, i) => { const q = mk('p', x); q.append(mk('b', g.won[i] ? g.won[i].join(', ') : '')); return q; })); $('au').checked = me.auto;\n}\n$('cc').onclick = () => send({ c: 'cards', n: me.count }); $('au').onchange = () => send({ c: 'auto', on: $('au').checked }); $('vc').onchange = () => speak('Tombala');\n\n// ---------- Yalan\u0131 bul, Yak\u0131n\u0131 bul, Kim yapar, \u0130sim \u015Fehir ----------\nconst big = n => n >= 10000 ? String(n).replace(/\\B(?=(\\d{3})+$)/g, '.') : String(n), up = s => s.toLocaleUpperCase('tr');\nlet turn = '', isT = 0;\nfunction ortak(p) {\n  if (p === 'bitti') return say(place(), (me.s || 0) + ' puan');\n  if (p === 'ara') return; say();\n  const G = g.game, key = G + g.idx + p; let q = g.q || '', u = '', form = false, l = [];\n  if (key !== turn) { turn = key; $('fi').value = ''; scrollTo(0, 0); if (G === 'isim' && p === 'yaz') sheet(); }\n  if (G === 'yakin') {\n    form = p === 'soru' && me.val === null;\n    u = p === 'soru' ? (me.val === null ? 'Tahmininizi yaz\u0131n (' + g.unit + ')' : 'Tahmininiz: ' + big(me.val) + '. Di\u011Ferleri bekleniyor.') : 'Do\u011Fru cevap: ' + big(g.right) + ' ' + g.unit + (me.val === null ? '. Tahmin yazmad\u0131n\u0131z.' : '. Tahmininiz: ' + big(me.val) + (me.gain ? '. +' + me.gain + ' puan' : ''));\n  } else if (G === 'yalan') {\n    form = p === 'yaz';\n    u = p === 'yaz' ? (me.warn ? '\"' + me.warn + '\" do\u011Fru cevaba \xE7ok yak\u0131n! Ba\u015Fka bir \u015Fey uydurun.' : me.lie ? 'Yalan\u0131n\u0131z: ' + me.lie + '. \u0130sterseniz de\u011Fi\u015Ftirin.' : '\u0130nand\u0131r\u0131c\u0131 bir yalan uydurun') : p === 'sec' ? (me.pick < 0 ? 'Do\u011Frusu hangisi?' : 'Se\xE7iminiz al\u0131nd\u0131') : me.gain ? '+' + me.gain + ' puan' : 'Bu soruda puan yok';\n    if (p !== 'yaz') l = g.list.map((o, i) => { const b = btn(o.t, () => send({ c: 'sec', n: i, q: g.idx }), undefined, (o.ok ? 'ok' : '') + (i === me.pick ? ' me' : '')); b.disabled = p !== 'sec' || me.pick >= 0 || i === me.own; if (i === me.own) b.append(mk('small', 'Sizin yalan\u0131n\u0131z')); return b; });\n  } else if (G === 'kim') {\n    u = p === 'soru' ? (me.vote ? 'Oyunuz al\u0131nd\u0131, de\u011Fi\u015Ftirebilirsiniz' : 'Gizlice birini se\xE7in') : me.gain ? '\xC7o\u011Funlukla ayn\u0131 d\xFC\u015F\xFCnd\xFCn\xFCz, +' + me.gain : 'Sonu\xE7 TV\\'de';\n    l = p === 'soru' ? g.players.filter(x => x.on).map(x => btn(x.no === me.no ? x.n + ' (ben)' : x.n, () => send({ c: 'kim', n: x.no, q: g.idx }), x.no === me.vote)) : g.rows.map(r => { const b = btn(r.n + ': ' + r.c + ' oy', null, undefined, r.top ? 'ok' : ''); b.disabled = true; return b; });\n  } else {\n    q = p === 'harf' ? 'Harf: ' + g.letter : p === 'yaz' ? g.letter + ' ile ba\u015Flayan' : g.cats[g.cat] + ' (' + g.letter + ')';\n    u = p === 'harf' ? 'Haz\u0131rlan\u0131n' : p === 'yaz' ? (g.ended ? g.ended + ' bitirdi, 10 saniyeniz var!' : '\u0130lk bitiren di\u011Ferlerine 10 saniye b\u0131rak\u0131r') : g.rows.length ? 'Yanl\u0131\u015F buldu\u011Funuza dokunup itiraz edin' : 'Kimse yazmad\u0131';\n    if (p === 'kontrol') l = g.rows.map(r => { const b = btn(r.t + (r.w ? '  +' + r.w : '  0'), () => send({ c: 'itiraz', n: r.no, k: g.cat }), me.bad.includes(r.no), r.w ? '' : 'zz'); b.append(mk('small', r.n + (r.x ? ', ' + r.x + ' itiraz' : ''))); b.disabled = r.no === me.no; return b; });\n  }\n  $('gq').textContent = q; $('gu').textContent = u; $('fo').hidden = !form; $('fi').inputMode = G === 'yakin' ? 'numeric' : 'text'; $('fi').maxLength = G === 'yakin' ? 15 : 40; $('fi').placeholder = G === 'yakin' ? 'Say\u0131' : 'Yalan\u0131n\u0131z';\n  $('is').hidden = !(G === 'isim' && p === 'yaz'); $('gl').replaceChildren(...l); $('gk').hidden = p !== 'kontrol'; $('gk').disabled = me.seen; $('gk').textContent = me.seen ? 'Di\u011Ferleri bekleniyor' : 'Tamam, devam';\n}\nfunction sheet() {\n  const f = $('is'), b = f.lastElementChild;\n  f.replaceChildren(...g.cats.map((c, i) => { const a = mk('label', c), x = mk('input', ''); x.maxLength = 24; x.value = me.ans[i] || ''; x.autocomplete = 'off'; x.setAttribute('autocorrect', 'off'); x.enterKeyHint = 'next'; x.oninput = () => { x.classList.remove('no'); clearTimeout(isT); isT = setTimeout(() => write(false), 250); }; x.onkeydown = e => { if (e.key !== 'Enter') return; e.preventDefault(); const n = f.querySelectorAll('input')[i + 1]; n ? n.focus() : b.click(); }; a.append(x); return a; }), b);\n}\nconst cells = () => [...$('is').querySelectorAll('input')], write = end => send({ c: 'yaz', q: g.idx, a: cells().map(x => x.value), end });\n$('is').onsubmit = e => { e.preventDefault(); let ok = true; cells().forEach(x => { const c = up(x.value.trim().charAt(0)), y = c === g.letter || g.letter === '\u0130' && c === 'I'; x.classList.toggle('no', !y); ok = ok && y; }); write(ok); if (!ok) $('gu').textContent = 'K\u0131rm\u0131z\u0131 kutular bo\u015F ya da ' + g.letter + ' ile ba\u015Flam\u0131yor'; else document.activeElement.blur(); };\n$('fo').onsubmit = e => { e.preventDefault(); const t = $('fi').value.trim(); if (!t) return; send({ c: g.game === 'yakin' ? 'sayi' : 'yalan', t, q: g.idx }); $('fi').value = ''; $('fi').blur(); };\n$('gk').onclick = () => send({ c: 'tamam', k: g.cat });\n\n$('in').onsubmit = e => { e.preventDefault(); name = $('nm').value.trim(); if (!name) return $('nm').focus(); put('oad', name); $('nm').blur(); open(); scrollTo(0, 0); };\n[['ok', 'dogru'], ['pa', 'pas'], ['ta', 'tabu']].forEach(([b, c]) => $(b).onclick = () => send({ c, no: me.cn }));\n$('go').onclick = () => send({ c: 'go' }); $('tg').onclick = () => send({ c: 'toggle' }); $('sk').onclick = () => send({ c: 'skip' }); $('sw').onclick = () => send({ c: 'team', t: 1 - me.team });\n$('nw').onclick = () => { if (confirm('Oyun silinip ba\u015Ftan ba\u015Flas\u0131n m\u0131?')) send({ c: 'new' }); };\n$('mn').onclick = () => { if (['lobi', 'bitti'].includes(g.phase) || confirm('Oyun yar\u0131da kesilsin mi?')) send({ c: 'pick', n: '' }); };\n$('nm').value = name; open();\n</script></body></html>\n";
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
var oyun = require_oyun();
var gameTvHtml = require_oyun_tv();
var gameHtml = require_oyun2();
var PORT = 8790;
var HOME = "http://127.0.0.1:" + PORT + "/home";
var GAME = "http://127.0.0.1:" + PORT + "/oyun";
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
    if (st.url === GAME && game.playing()) game.toggle();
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
var game = oyun(function() {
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
  var tiles = '<a href="/oyun"><b style="background:#c8302b">O</b><span>Oyunlar</span></a>' + cfg.favs.slice(0, 11).map(function(f) {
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
  if (p === "/oyun" && local(req)) return out(200, "text/html", gameTvHtml);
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
