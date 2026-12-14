"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = exports.constants = void 0;

var fsInterop = interopRequireDefault(require("fs"));

var utilModule = require("util");

var pathModule = require("path");

function interopRequireDefault(obj) {
  return obj && obj.__esModule ? obj : { default: obj };
}

function asyncGeneratorStep(gen, resolve, reject, onNext, onThrow, key, arg) {
  try {
    var info = gen[key](arg);
    var value = info.value;
  } catch (error) {
    reject(error);
    return;
  }
  if (info.done) {
    resolve(value);
  } else {
    Promise.resolve(value).then(onNext, onThrow);
  }
}

function asyncToGenerator(fn) {
  return function () {
    var self = this,
      args = arguments;
    return new Promise(function (resolve, reject) {
      var gen = fn.apply(self, args);
      function onNext(value) {
        asyncGeneratorStep(gen, resolve, reject, onNext, onThrow, "next", value);
      }
      function onThrow(err) {
        asyncGeneratorStep(gen, resolve, reject, onNext, onThrow, "throw", err);
      }
      onNext(undefined);
    });
  };
}

function defineProperty(obj, key, value) {
  if (key in obj) {
    Object.defineProperty(obj, key, {
      value: value,
      enumerable: true,
      configurable: true,
      writable: true
    });
  } else {
    obj[key] = value;
  }
  return obj;
}

function classPrivateMethodGet(receiver, privateSet, fn) {
  if (!privateSet.has(receiver)) {
    throw new TypeError("attempted to get private field on non-instance");
  }
  return fn;
}

const fs = {
  read: (0, utilModule.promisify)(fsInterop.default.read),
  write: (0, utilModule.promisify)(fsInterop.default.write),
  open: (0, utilModule.promisify)(fsInterop.default.open),
  close: (0, utilModule.promisify)(fsInterop.default.close)
};
const nullByte = Buffer.alloc(1);
nullByte[0] = 0;
const constants = {
  TYPE_LOSSY: 0,
  TYPE_LOSSLESS: 1,
  TYPE_EXTENDED: 2
};
exports.constants = constants;

function VP8Width(data) {
  let n = (data[7] << 8) | data[6];
  return n & 0b0011111111111111;
}

function VP8Height(data) {
  let n = (data[9] << 8) | data[8];
  return n & 0b0011111111111111;
}

function VP8LWidth(data) {
  let n = (data[2] << 8) | data[1];
  return (n & 0b0011111111111111) + 1;
}

function VP8LHeight(data) {
  let n = (data[4] << 16) | (data[3] << 8) | data[2];
  n = n >> 6;
  return (n & 0b0011111111111111) + 1;
}

function doesVP8LHaveAlpha(data) {
  return !!(data[4] & 0b00010000);
}

function createBasicChunk(name, data) {
  let chunk = Buffer.alloc(8),
    size = data.length,
    out;
  chunk.write(name, 0);
  chunk.writeUInt32LE(size, 4);
  out = [chunk, data];

  if (size & 1) {
    out[2] = nullByte;
  }

  return out;
}

var convertToExtendedBrand = new WeakSet();

var demuxFrameBrand = new WeakSet();

var readHeaderBrand = new WeakSet();

var readChunkHeaderBrand = new WeakSet();

var readChunkHeader_bufBrand = new WeakSet();

var readChunk_rawBrand = new WeakSet();

var readChunk_VPBrand = new WeakSet();

var readChunk_VP8_bufBrand = new WeakSet();

var readChunk_VP8LBrand = new WeakSet();

var readChunk_VP8L_bufBrand = new WeakSet();

var readChunk_VP8XBrand = new WeakSet();

var readChunk_ANIMBrand = new WeakSet();

var readChunk_ANMFBrand = new WeakSet();

var readChunk_ALPHBrand = new WeakSet();

var readChunk_ALPH_bufBrand = new WeakSet();

var readChunk_ICCPBrand = new WeakSet();

var readChunk_EXIFBrand = new WeakSet();

var readChunk_XMPBrand = new WeakSet();

var readChunk_SkipBrand = new WeakSet();

var readBrand = new WeakSet();

class Image {
  constructor() {
    readBrand.add(this);

    readChunk_SkipBrand.add(this);

    readChunk_XMPBrand.add(this);

    readChunk_EXIFBrand.add(this);

    readChunk_ICCPBrand.add(this);

    readChunk_ALPH_bufBrand.add(this);

    readChunk_ALPHBrand.add(this);

    readChunk_ANMFBrand.add(this);

    readChunk_ANIMBrand.add(this);

    readChunk_VP8XBrand.add(this);

    readChunk_VP8L_bufBrand.add(this);

    readChunk_VP8LBrand.add(this);

    readChunk_VP8_bufBrand.add(this);

    readChunk_VPBrand.add(this);

    readChunk_rawBrand.add(this);

    readChunkHeader_bufBrand.add(this);

    readChunkHeaderBrand.add(this);

    readHeaderBrand.add(this);

    demuxFrameBrand.add(this);

    convertToExtendedBrand.add(this);

    defineProperty(this, "data", null);

    defineProperty(this, "loaded", false);

    defineProperty(this, "path", "");
  }

  clear() {
    this.data = null;
    this.path = "";
    this.loaded = false;
  }

  get width() {
    if (!this.loaded) {
      return undefined;
    }

    let d = this.data;
    return d.extended
      ? d.extended.width
      : d.vp8l
      ? d.vp8l.width
      : d.vp8
      ? d.vp8.width
      : undefined;
  }

  get height() {
    if (!this.loaded) {
      return undefined;
    }

    let d = this.data;
    return d.extended
      ? d.extended.height
      : d.vp8l
      ? d.vp8l.height
      : d.vp8
      ? d.vp8.height
      : undefined;
  }

  get type() {
    return this.loaded ? this.data.type : undefined;
  }

  get hasAnim() {
    return this.loaded
      ? this.data.extended
        ? this.data.extended.hasAnim
        : false
      : false;
  }

  get anim() {
    return this.hasAnim ? this.data.anim : undefined;
  }

  get frameCount() {
    return this.anim ? this.anim.frameCount : 0;
  }

  get iccp() {
    return this.data.extended
      ? this.data.extended.hasICCP
        ? this.data.iccp.raw
        : undefined
      : undefined;
  }

  set iccp(raw) {
    if (!this.data.extended) {
      classPrivateMethodGet(
        this,
        convertToExtendedBrand,
        convertToExtendedMethod
      ).call(this);
    }

    if (raw === undefined) {
      this.data.extended.hasICCP = false;
      delete this.data.iccp;
    } else {
      this.data.iccp = {
        raw
      };
      this.data.extended.hasICCP = true;
    }
  }

  get exif() {
    return this.data.extended
      ? this.data.extended.hasEXIF
        ? this.data.exif.raw
        : undefined
      : undefined;
  }

  set exif(raw) {
    if (!this.data.extended) {
      classPrivateMethodGet(
        this,
        convertToExtendedBrand,
        convertToExtendedMethod
      ).call(this);
    }

    if (raw === undefined) {
      this.data.extended.hasEXIF = false;
      delete this.data.exif;
    } else {
      this.data.exif = {
        raw
      };
      this.data.extended.hasEXIF = true;
    }
  }

  get xmp() {
    return this.data.extended
      ? this.data.extended.hasXMP
        ? this.data.xmp.raw
        : undefined
      : undefined;
  }

  set xmp(raw) {
    if (!this.data.extended) {
      classPrivateMethodGet(
        this,
        convertToExtendedBrand,
        convertToExtendedMethod
      ).call(this);
    }

    if (raw === undefined) {
      this.data.extended.hasXMP = false;
      delete this.data.xmp;
    } else {
      this.data.xmp = {
        raw
      };
      this.data.extended.hasXMP = true;
    }
  }

  load(path) {
    var self = this;

    return asyncToGenerator(function* () {
      self.path = path;
      self.data = yield classPrivateMethodGet(self, readBrand, readMethod).call(
        self,
        path
      );
      self.loaded = true;
    })();
  }

  demuxAnim(path, frame = -1, prefix = "#FNAME#") {
    var self = this;

    return asyncToGenerator(function* () {
      let start = 0,
        end = self.frameCount;

      if (end == 0) {
        throw new Error("This WebP isn't an animation");
      }

      if (frame != -1) {
        start = end = frame;
      }

      for (let i = start; i <= end; i++) {
        yield classPrivateMethodGet(self, demuxFrameBrand, demuxFrameMethod).call(
          self,
          `${path}/${prefix}_${i}.webp`.replace(
            /#FNAME#/g,
            (0, pathModule.basename)(self.path, ".webp")
          ),
          self.anim.frames[i]
        );
      }
    })();
  }

  replaceFrame(path, frame) {
    var self = this;

    return asyncToGenerator(function* () {
      if (!self.hasAnim) {
        throw new Error("WebP isn't animated");
      }

      if (frame < 0 || frame >= self.frameCount) {
        throw new Error(
          `Frame index ${frame} out of bounds (0<=index<${self.frameCount})`
        );
      }

      let r = new Image();
      yield r.load(path);

      switch (r.type) {
        case constants.TYPE_LOSSY:
        case constants.TYPE_LOSSLESS:
          break;

        case constants.TYPE_EXTENDED:
          if (r.hasAnim) {
            throw new Error("Merging animations not currently supported");
          }

          break;

        default:
          throw new Error("Unknown WebP type");
      }

      switch (self.anim.frames[frame].type) {
        case constants.TYPE_LOSSY:
          if (self.anim.frames[frame].vp8.alpha) {
            delete self.anim.frames[frame].alph;
          }

          delete self.anim.frames[frame].vp8;
          break;

        case constants.TYPE_LOSSLESS:
          delete self.anim.frames[frame].vp8l;
          break;

        default:
          throw new Error("Unknown frame type");
      }

      switch (r.type) {
        case constants.TYPE_LOSSY:
          self.anim.frames[frame].vp8 = r.data.vp8;
          break;

        case constants.TYPE_LOSSLESS:
          self.anim.frames[frame].vp8l = r.data.vp8l;
          break;

        case constants.TYPE_EXTENDED:
          if (r.data.vp8) {
            self.anim.frames[frame].vp8 = r.data.vp8;

            if (r.data.vp8.alpha) {
              self.anim.frames[frame].alph = r.data.alph;
            }
          } else if (r.data.vp8l) {
            self.anim.frames[frame].vp8l = r.data.vp8l;
          }

          break;
      }

      self.anim.frames[frame].width = r.width;
      self.anim.frames[frame].height = r.height;
    })();
  }

  muxAnim({ path, bgColor = [255, 255, 255, 255], loops = 0 } = {}) {
    var self = this;

    return asyncToGenerator(function* () {
      return Image.muxAnim({
        path,
        bgColor,
        loops,
        frames: self.frames
      });
    })();
  }

  static muxAnim({
    path,
    frames,
    width = 0,
    height = 0,
    bgColor = [255, 255, 255, 255],
    loops = 0,
    delay = 100,
    x = 0,
    y = 0,
    blend = true,
    dispose = false
  } = {}) {
    return asyncToGenerator(function* () {
      let header = Buffer.alloc(12),
        chunk = Buffer.alloc(18),
        out = [],
        img,
        alpha = false,
        size,
        w = 0,
        h = 0;

      let widthValue = width - 1,
        heightValue = height - 1;

      if (frames.length == 0) {
        throw new Error("No frames to mux");
      } else if (widthValue <= 0 || widthValue > 1 << 24) {
        throw new Error("Width out of range");
      } else if (heightValue <= 0 || heightValue > 1 << 24) {
        throw new Error("Height out of range");
      } else if (heightValue * widthValue > Math.pow(2, 32) - 1) {
        throw new Error(`Width*height too large (${widthValue}, ${heightValue})`);
      } else if (loops < 0 || loops >= 1 << 24) {
        throw new Error("Loops out of range");
      } else if (delay < 0 || delay >= 1 << 24) {
        throw new Error("Delay out of range");
      } else if (x < 0 || x >= 1 << 24) {
        throw new Error("X out of range");
      } else if (y < 0 || y >= 1 << 24) {
        throw new Error("Y out of range");
      }

      header.write("RIFF", 0);
      header.write("WEBP", 8);
      chunk.write("VP8X", 0);
      chunk.writeUInt32LE(10, 4);
      chunk[8] |= 0b00000010;

      if (width != 0) {
        chunk.writeUIntLE(widthValue, 12, 3);
      }

      if (height != 0) {
        chunk.writeUIntLE(heightValue, 15, 3);
      }

      out.push(header, chunk);
      chunk = Buffer.alloc(14);
      chunk.write("ANIM", 0);
      chunk.writeUInt32LE(6, 4);
      chunk.writeUInt8(bgColor[2], 8);
      chunk.writeUInt8(bgColor[1], 9);
      chunk.writeUInt8(bgColor[0], 10);
      chunk.writeUInt8(bgColor[3], 11);
      chunk.writeUInt16LE(loops, 12);
      out.push(chunk);

      for (let i = 0, l = frames.length; i < l; i++) {
        let delayValue =
            typeof frames[i].delay === "undefined" ? delay : frames[i].delay,
          arg1 = typeof frames[i].x === "undefined" ? x : frames[i].x,
          yValue = typeof frames[i].y === "undefined" ? y : frames[i].y,
          blendValue =
            typeof frames[i].blend === "undefined" ? blend : frames[i].blend,
          disposeValue =
            typeof frames[i].dispose === "undefined"
              ? dispose
              : frames[i].dispose,
          size = 16,
          keepChunk = true,
          imgData;

        if (delay < 0 || delay >= 1 << 24) {
          throw new Error(`Delay out of range on frame ${i}`);
        } else if (x < 0 || x >= 1 << 24) {
          throw new Error(`X out of range on frame ${i}`);
        } else if (y < 0 || y >= 1 << 24) {
          throw new Error(`Y out of range on frame ${i}`);
        }

        chunk = Buffer.alloc(24);
        chunk.write("ANMF", 0);
        chunk.writeUIntLE(arg1, 8, 3);
        chunk.writeUIntLE(yValue, 11, 3);
        chunk.writeUIntLE(delayValue, 20, 3);

        if (!blendValue) {
          chunk[23] |= 0b00000010;
        }

        if (disposeValue) {
          chunk[23] |= 0b00000001;
        }

        if (frames[i].path) {
          img = new Image();
          yield img.load(frames[i].path);
        } else {
          img = {
            data: frames[i]
          };
        }

        chunk.writeUIntLE(img.data.width - 1, 14, 3);
        chunk.writeUIntLE(img.data.height - 1, 17, 3);

        switch (img.data.type) {
          case constants.TYPE_LOSSY:
            {
              let c = img.data.vp8;
              w = c.width > w ? c.width : w;
              h = c.height > h ? c.height : h;
              size += c.raw.length + 8;
              imgData = createBasicChunk("VP8 ", c.raw);
            }
            break;

          case constants.TYPE_LOSSLESS:
            {
              let c = img.data.vp8l;
              w = c.width > w ? c.width : w;
              h = c.height > h ? c.height : h;
              size += c.raw.length + 8;

              if (c.alpha) {
                alpha = true;
              }

              imgData = createBasicChunk("VP8L", c.raw);
            }
            break;

          case constants.TYPE_EXTENDED:
            if (img.data.extended.hasAnim) {
              let fr = img.data.anim.frames;
              keepChunk = false;

              if (img.data.extended.hasAlpha) {
                alpha = true;
              }

              for (let i = 0, l = fr.length; i < l; i++) {
                w = fr[i].width + arg1 > w ? fr[i].width + arg1 : w;
                h = fr[i].height + yValue > h ? fr[i].height + yValue : h;
                let b = Buffer.alloc(8);
                b.write("ANMF", 0);
                b.writeUInt32LE(fr[i].raw.length, 4);
                out.push(b, fr[i].raw);

                if (fr[i].raw.length & 1) {
                  out.push(nullByte);
                }

                b = fr[i].raw;
                b.writeUIntLE(arg1, 0, 3);
                b.writeUIntLE(yValue, 3, 3);
                b.writeUIntLE(delayValue, 12, 3);

                if (!blendValue) {
                  b[15] |= 0b00000010;
                } else {
                  b[15] &= 0b11111101;
                }

                if (disposeValue) {
                  b[15] |= 0b00000001;
                } else {
                  b[15] &= 0b11111110;
                }
              }
            } else {
              w = img.data.extended.width > w ? img.data.extended.width : w;
              h =
                img.data.extended.height > h ? img.data.extended.height : h;

              if (img.data.vp8) {
                imgData = [];

                if (img.data.alph) {
                  alpha = true;
                  imgData.push(...createBasicChunk("ALPH", img.data.alph.raw));
                  size += img.data.alph.raw.length + 8;
                }

                imgData.push(...createBasicChunk("VP8 ", img.data.vp8.raw));
                size += img.data.vp8.raw.length + 8;
              } else if (img.data.vp8l) {
                imgData = createBasicChunk("VP8L", img.data.vp8l.raw);

                if (img.data.vp8l.alpha) {
                  alpha = true;
                }

                size += img.data.vp8l.raw.length + 8;
              }
            }

            break;

          default:
            throw new Error("Unknown image type");
        }

        if (keepChunk) {
          chunk.writeUInt32LE(size, 4);
          out.push(chunk, ...imgData);
        }
      }

      if (width == 0) {
        out[1].writeUIntLE(w - 1, 12, 3);
      }

      if (height == 0) {
        out[1].writeUIntLE(h - 1, 15, 3);
      }

      size = 4;

      for (let i = 1, l = out.length; i < l; i++) {
        size += out[i].length;
      }

      header.writeUInt32LE(size, 4);

      if (alpha) {
        out[1][8] |= 0b00010000;
      }

      let fp = yield fs.open(path, "w");

      for (let i = 0, l = out.length; i < l; i++) {
        yield fs.write(fp, out[i], 0, undefined, undefined);
      }

      yield fs.close(fp);
    })();
  }
}

var convertToExtendedMethod = function convertToExtendedMethod() {
  if (!this.loaded) {
    throw new Error("No image loaded");
  }

  this.data.type = constants.TYPE_EXTENDED;
  this.data.extended = {
    hasICC: false,
    hasAlpha: false,
    hasEXIF: false,
    hasXMP: false,
    width: this.vp8 ? this.vp8.width : this.vp8l ? this.vp8l.width : 1,
    height: this.vp8 ? this.vp8.height : this.vp8l ? this.vp8l.height : 1
  };
};

var demuxFrameMethod =  (function () {
  var demuxFrameAsync = asyncToGenerator(function* (path, frame) {
    let header = Buffer.alloc(12),
      size,
      chunk,
      out = [];
    header.write("RIFF", 0);
    header.write("WEBP", 8);
    out.push(header);

    if (
      this.data.extended.hasICC ||
      this.data.extended.hasEXIF ||
      this.data.extended.hasXMP ||
      (frame.vp8 && frame.vp8.alpha)
    ) {
      chunk = Buffer.alloc(18);
      chunk.write("VP8X", 0);
      chunk.writeUInt32LE(10, 4);

      if (this.data.extended.hasICC) {
        chunk[8] |= 0b00100000;
      }

      if ((frame.vp8l && frame.vp8l.alpha) || (frame.vp8 && frame.vp8.alpha)) {
        chunk[8] |= 0b00010000;
      }

      if (this.data.extended.hasEXIF) {
        chunk[8] |= 0b00001000;
      }

      if (this.data.extended.hasXMP) {
        chunk[8] |= 0b00000100;
      }

      chunk.writeUIntLE(frame.width - 1, 12, 3);
      chunk.writeUIntLE(frame.height - 1, 15, 3);
      out.push(chunk);

      if (this.data.extended.hasICC) {
        out.push(...createBasicChunk("ICCP", this.data.extended.icc.raw));
      }
    }

    if (frame.vp8l) {
      out.push(...createBasicChunk("VP8L", frame.vp8l.raw));
    } else if (frame.vp8) {
      if (frame.vp8.alpha) {
        out.push(...createBasicChunk("ALPH", frame.alph.raw));
      }

      out.push(...createBasicChunk("VP8 ", frame.vp8.raw));
    } else {
      throw new Error("Frame has no VP8/VP8L?");
    }

    if (this.type == constants.TYPE_EXTENDED) {
      if (this.data.extended.hasEXIF) {
        out.push(...createBasicChunk("EXIF", this.data.extended.exif.raw));
      }

      if (this.data.extended.hasXMP) {
        out.push(...createBasicChunk("XMP ", this.data.extended.xmp.raw));
      }
    }

    size = 4;

    for (let i = 1, l = out.length; i < l; i++) {
      size += out[i].length;
    }

    header.writeUInt32LE(size, 4);
    let fp = yield fs.open(path, "w");

    for (let i = 0, l = out.length; i < l; i++) {
      yield fs.write(fp, out[i], 0, undefined, undefined);
    }

    yield fs.close(fp);
  });

  function demuxFrameMethod(arg2, arg3) {
    return demuxFrameAsync.apply(this, arguments);
  }

  return demuxFrameMethod;
})();

var readHeaderMethod =  (function () {
  var readHeaderAsync = asyncToGenerator(function* (fd) {
    let buf = Buffer.alloc(12);
    let { bytesRead } = yield fs.read(fd, buf, 0, 12, undefined);

    if (bytesRead != 12) {
      throw new Error("Reached end of file while reading header");
    }

    if (buf.toString("utf8", 0, 4) != "RIFF") {
      throw new Error("Bad header (not RIFF)");
    }

    if (buf.toString("utf8", 8, 12) != "WEBP") {
      throw new Error("Bad header (not WEBP)");
    }

    return {
      fileSize: buf.readUInt32LE(4)
    };
  });

  function readHeaderMethod(arg4) {
    return readHeaderAsync.apply(this, arguments);
  }

  return readHeaderMethod;
})();

var readChunkHeaderMethod =  (function () {
  var readChunkHeaderAsync = asyncToGenerator(function* (fd) {
    let buf = Buffer.alloc(8);
    let { bytesRead } = yield fs.read(fd, buf, 0, 8, undefined);

    if (bytesRead == 0) {
      return {
        fourCC: "\x00\x00\x00\x00",
        size: 0
      };
    } else if (bytesRead < 8) {
      throw new Error("Reached end of file while reading chunk header");
    }

    return {
      fourCC: buf.toString("utf8", 0, 4),
      size: buf.readUInt32LE(4)
    };
  });

  function readChunkHeaderMethod(arg5) {
    return readChunkHeaderAsync.apply(this, arguments);
  }

  return readChunkHeaderMethod;
})();

var readChunkHeader_bufMethod = function readChunkHeader_bufMethod(buf, cursor) {
  if (cursor >= buf.length) {
    return {
      fourCC: "\x00\x00\x00\x00",
      size: 0
    };
  }

  return {
    fourCC: buf.toString("utf8", cursor, cursor + 4),
    size: buf.readUInt32LE(cursor + 4)
  };
};

var readChunk_rawMethod =  (function () {
  var readChunk_rawAsync = asyncToGenerator(function* (n, fd, size) {
    let buf = Buffer.alloc(size),
      discard = Buffer.alloc(1);
    let { bytesRead } = yield fs.read(fd, buf, 0, size, undefined);

    if (bytesRead != size) {
      throw new Error(`Reached end of file while reading ${n} chunk`);
    }

    if (size & 1) {
      yield fs.read(fd, discard, 0, 1, undefined);
    }

    return {
      raw: buf
    };
  });

  function readChunk_rawMethod(arg6, arg7, arg8) {
    return readChunk_rawAsync.apply(this, arguments);
  }

  return readChunk_rawMethod;
})();

var readChunk_VPMethod =  (function () {
  var readChunk_VPAsync = asyncToGenerator(function* (fd, size) {
    let buf = Buffer.alloc(size),
      discard = Buffer.alloc(1);
    let { bytesRead } = yield fs.read(fd, buf, 0, size, undefined);

    if (bytesRead != size) {
      throw new Error("Reached end of file while reading VP8 chunk");
    }

    if (size & 1) {
      yield fs.read(fd, discard, 0, 1, undefined);
    }

    return {
      raw: buf,
      width: VP8Width(buf, 8),
      height: VP8Height(buf, 8)
    };
  });

  function readChunk_VPMethod(arg9, arg10) {
    return readChunk_VPAsync.apply(this, arguments);
  }

  return readChunk_VPMethod;
})();

var readChunk_VP8_bufMethod = function readChunk_VP8_bufMethod(buf, size, cursor) {
  if (cursor >= buf.length) {
    throw new Error("Reached end of buffer while reading VP8 chunk");
  }

  let raw = buf.slice(cursor, cursor + size);
  return {
    raw,
    width: VP8Width(raw),
    height: VP8Height(raw)
  };
};

var readChunk_VP8LMethod =  (function () {
  var readChunk_VP8LAsync = asyncToGenerator(function* (fd, size) {
    let buf = Buffer.alloc(size),
      discard = Buffer.alloc(1);
    let { bytesRead } = yield fs.read(fd, buf, 0, size, undefined);

    if (bytesRead != size) {
      throw new Error("Reached end of file while reading VP8L chunk");
    }

    if (size & 1) {
      yield fs.read(fd, discard, 0, 1, undefined);
    }

    return {
      raw: buf,
      alpha: doesVP8LHaveAlpha(buf, 0),
      width: VP8LWidth(buf),
      height: VP8LHeight(buf)
    };
  });

  function readChunk_VP8LMethod(arg11, arg12) {
    return readChunk_VP8LAsync.apply(this, arguments);
  }

  return readChunk_VP8LMethod;
})();

var readChunk_VP8L_bufMethod = function readChunk_VP8L_bufMethod(buf, size, cursor) {
  if (cursor >= buf.length) {
    throw new Error("Reached end of buffer while reading VP8L chunk");
  }

  let raw = buf.slice(cursor, cursor + size);
  return {
    raw,
    alpha: doesVP8LHaveAlpha(raw),
    width: VP8LWidth(raw),
    height: VP8LHeight(raw)
  };
};

var readChunk_VP8XMethod =  (function () {
  var readChunk_VP8XAsync = asyncToGenerator(function* (fd, size) {
    let buf = Buffer.alloc(size);
    let { bytesRead } = yield fs.read(fd, buf, 0, size, undefined);

    if (bytesRead != size) {
      throw new Error("Reached end of file while reading VP8X chunk");
    }

    return {
      raw: buf,
      hasICC: !!(buf[0] & 0b00100000),
      hasAlpha: !!(buf[0] & 0b00010000),
      hasEXIF: !!(buf[0] & 0b00001000),
      hasXMP: !!(buf[0] & 0b00000100),
      hasAnim: !!(buf[0] & 0b00000010),
      width: buf.readUIntLE(4, 3) + 1,
      height: buf.readUIntLE(7, 3) + 1
    };
  });

  function readChunk_VP8XMethod(arg13, arg14) {
    return readChunk_VP8XAsync.apply(this, arguments);
  }

  return readChunk_VP8XMethod;
})();

var readChunk_ANIMMethod =  (function () {
  var readChunk_ANIMAsync = asyncToGenerator(function* (fd, size) {
    let buf = Buffer.alloc(size);
    let { bytesRead } = yield fs.read(fd, buf, 0, size, undefined);

    if (bytesRead != size) {
      throw new Error("Reached end of file while reading ANIM chunk");
    }

    return {
      raw: buf,
      bgColor: buf.slice(0, 4),
      loopCount: buf.readUInt16LE(4)
    };
  });

  function readChunk_ANIMMethod(arg15, arg16) {
    return readChunk_ANIMAsync.apply(this, arguments);
  }

  return readChunk_ANIMMethod;
})();

var readChunk_ANMFMethod =  (function () {
  var readChunk_ANMFAsync = asyncToGenerator(function* (fd, size) {
    let buf = Buffer.alloc(size),
      discard = Buffer.alloc(1);
    let { bytesRead } = yield fs.read(fd, buf, 0, size, undefined);

    if (bytesRead != size) {
      throw new Error("Reached end of file while reading ANMF chunk");
    }

    if (size & 1) {
      yield fs.read(fd, discard, 0, 1, undefined);
    }

    let out = {
      raw: buf,
      x: buf.readUIntLE(0, 3),
      y: buf.readUIntLE(3, 3),
      width: buf.readUIntLE(6, 3) + 1,
      height: buf.readUIntLE(9, 3) + 1,
      duration: buf.readUIntLE(12, 3),
      blend: !(buf[15] & 0b00000010),
      dispose: !!(buf[15] & 0b00000001)
    };
    let keepLooping = true,
      cursor = 16;

    while (keepLooping) {
      let header = classPrivateMethodGet(
          this,
          readChunkHeader_bufBrand,
          readChunkHeader_bufMethod
        ).call(this, buf, cursor),
        t;

      cursor += 8;

      switch (header.fourCC) {
        case "VP8 ":
          if (!out.vp8) {
            out.type = constants.TYPE_LOSSY;
            out.vp8 = classPrivateMethodGet(
              this,
              readChunk_VP8_bufBrand,
              readChunk_VP8_bufMethod
            ).call(this, buf, header.size, cursor);
          }

          break;

        case "VP8L":
          if (!out.vp8l) {
            out.type = constants.TYPE_LOSSLESS;
            out.vp8l = classPrivateMethodGet(
              this,
              readChunk_VP8L_bufBrand,
              readChunk_VP8L_bufMethod
            ).call(this, buf, header.size, cursor);
          }

          break;

        case "ALPH":
          if (out.vp8) {
            out.alph = classPrivateMethodGet(
              this,
              readChunk_ALPH_bufBrand,
              readChunk_ALPH_bufMethod
            ).call(this, buf, header.size, cursor);
            out.vp8.alpha = true;
          }

          break;

        case "\x00\x00\x00\x00":
        default:
          keepLooping = false;
          break;
      }

      cursor += header.size + 1;

      if (header.size & 1) {
        cursor++;
      }

      if (cursor >= buf.length) {
        keepLooping = false;
      }
    }

    return out;
  });

  function readChunk_ANMFMethod(arg17, arg18) {
    return readChunk_ANMFAsync.apply(this, arguments);
  }

  return readChunk_ANMFMethod;
})();

var readChunk_ALPHMethod =  (function () {
  var readChunk_ALPHAsync = asyncToGenerator(function* (fd, size) {
    return classPrivateMethodGet(this, readChunk_rawBrand, readChunk_rawMethod).call(
      this,
      "ALPH",
      fd,
      size
    );
  });

  function readChunk_ALPHMethod(arg19, arg20) {
    return readChunk_ALPHAsync.apply(this, arguments);
  }

  return readChunk_ALPHMethod;
})();

var readChunk_ALPH_bufMethod = function readChunk_ALPH_bufMethod(buf, size, cursor) {
  if (cusor >= buf.length) {
    throw new Error("Reached end of buffer while reading ALPH chunk");
  }

  return {
    raw: buf.slice(cursor, cursor + size)
  };
};

var readChunk_ICCPMethod =  (function () {
  var readChunk_ICCPAsync = asyncToGenerator(function* (fd, size) {
    return classPrivateMethodGet(this, readChunk_rawBrand, readChunk_rawMethod).call(
      this,
      "ICCP",
      fd,
      size
    );
  });

  function readChunk_ICCPMethod(arg21, arg22) {
    return readChunk_ICCPAsync.apply(this, arguments);
  }

  return readChunk_ICCPMethod;
})();

var readChunk_EXIFMethod =  (function () {
  var readChunk_EXIFAsync = asyncToGenerator(function* (fd, size) {
    return classPrivateMethodGet(this, readChunk_rawBrand, readChunk_rawMethod).call(
      this,
      "EXIF",
      fd,
      size
    );
  });

  function readChunk_EXIFMethod(arg23, arg24) {
    return readChunk_EXIFAsync.apply(this, arguments);
  }

  return readChunk_EXIFMethod;
})();

var readChunk_XMPMethod =  (function () {
  var readChunk_XMPAsync = asyncToGenerator(function* (fd, size) {
    return classPrivateMethodGet(this, readChunk_rawBrand, readChunk_rawMethod).call(
      this,
      "XML",
      fd,
      size
    );
  });

  function readChunk_XMPMethod(arg25, arg26) {
    return readChunk_XMPAsync.apply(this, arguments);
  }

  return readChunk_XMPMethod;
})();

var readChunk_SkipMethod =  (function () {
  var readChunk_SkipAsync = asyncToGenerator(function* (fd, size) {
    let buf = Buffer.alloc(size),
      discard = Buffer.alloc(1);
    let { bytesRead } = yield fs.read(fd, buf, 0, size, undefined);

    if (bytesRead != size) {
      throw new Error("Reached end of file while skipping chunk");
    }

    if (size & 1) {
      yield fs.read(fd, discard, 0, 1, undefined);
    }
  });

  function readChunk_SkipMethod(arg27, arg28) {
    return readChunk_SkipAsync.apply(this, arguments);
  }

  return readChunk_SkipMethod;
})();

var readMethod =  (function () {
  var readAsync = asyncToGenerator(function* (path) {
    let fd = yield fs.open(path, "r"),
      out = {},
      keepLooping = true,
      first = true;
    let { fileSize } = yield classPrivateMethodGet(
      this,
      readHeaderBrand,
      readHeaderMethod
    ).call(this, fd);

    while (keepLooping) {
      let { fourCC, size } = yield classPrivateMethodGet(
        this,
        readChunkHeaderBrand,
        readChunkHeaderMethod
      ).call(this, fd);

      switch (fourCC) {
        case "VP8 ":
          if (!out.vp8) {
            out.vp8 = yield classPrivateMethodGet(
              this,
              readChunk_VPBrand,
              readChunk_VPMethod
            ).call(this, fd, size);
          } else {
            yield classPrivateMethodGet(
              this,
              readChunk_SkipBrand,
              readChunk_SkipMethod
            ).call(this, fd, size);
          }

          if (first) {
            out.type = constants.TYPE_LOSSY;
            keepLooping = false;
          }

          break;

        case "VP8L":
          if (!out.vp8l) {
            out.vp8l = yield classPrivateMethodGet(
              this,
              readChunk_VP8LBrand,
              readChunk_VP8LMethod
            ).call(this, fd, size);
          } else {
            yield classPrivateMethodGet(
              this,
              readChunk_SkipBrand,
              readChunk_SkipMethod
            ).call(this, fd, size);
          }

          if (first) {
            out.type = constants.TYPE_LOSSLESS;
            keepLooping = false;
          }

          break;

        case "VP8X":
          if (!out.extended) {
            out.type = constants.TYPE_EXTENDED;
            out.extended = yield classPrivateMethodGet(
              this,
              readChunk_VP8XBrand,
              readChunk_VP8XMethod
            ).call(this, fd, size);
          } else {
            yield classPrivateMethodGet(
              this,
              readChunk_SkipBrand,
              readChunk_SkipMethod
            ).call(this, fd, size);
          }

          break;

        case "ANIM":
          if (!out.anim) {
            let { raw, bgColor, loopCount } = yield classPrivateMethodGet(
              this,
              readChunk_ANIMBrand,
              readChunk_ANIMMethod
            ).call(this, fd, size);
            out.anim = {
              backgroundColor: [bgColor[2], bgColor[1], bgColor[0], bgColor[3]],
              loopCount,
              frames: []
            };
            out.anim.raw = raw;
          } else {
            yield classPrivateMethodGet(
              this,
              readChunk_SkipBrand,
              readChunk_SkipMethod
            ).call(this, fd, size);
          }

          break;

        case "ANMF":
          {
            let f = yield classPrivateMethodGet(
              this,
              readChunk_ANMFBrand,
              readChunk_ANMFMethod
            ).call(this, fd, size);
            out.anim.frames.push(f);
          }
          break;

        case "ALPH":
          if (!out.alph) {
            out.alph = yield classPrivateMethodGet(
              this,
              readChunk_ALPHBrand,
              readChunk_ALPHMethod
            ).call(this, fd, size);
          } else {
            yield classPrivateMethodGet(
              this,
              readChunk_SkipBrand,
              readChunk_SkipMethod
            ).call(this, fd, size);
          }

          break;

        case "ICCP":
          if (!out.iccp) {
            out.iccp = yield classPrivateMethodGet(
              this,
              readChunk_ICCPBrand,
              readChunk_ICCPMethod
            ).call(this, fd, size);
          } else {
            yield classPrivateMethodGet(
              this,
              readChunk_SkipBrand,
              readChunk_SkipMethod
            ).call(this, fd, size);
          }

          break;

        case "EXIF":
          if (!out.exif) {
            out.exif = yield classPrivateMethodGet(
              this,
              readChunk_EXIFBrand,
              readChunk_EXIFMethod
            ).call(this, fd, size);
          } else {
            yield classPrivateMethodGet(
              this,
              readChunk_SkipBrand,
              readChunk_SkipMethod
            ).call(this, fd, size);
          }

          break;

        case "XMP ":
          if (!out.xmp) {
            out.xmp = yield classPrivateMethodGet(
              this,
              readChunk_XMPBrand,
              readChunk_XMPMethod
            ).call(this, fd, size);
          } else {
            yield classPrivateMethodGet(
              this,
              readChunk_SkipBrand,
              readChunk_SkipMethod
            ).call(this, fd, size);
          }

          break;

        case "\x00\x00\x00\x00":
          keepLooping = false;
          break;

        default:
          yield classPrivateMethodGet(
            this,
            readChunk_SkipBrand,
            readChunk_SkipMethod
          ).call(this, fd, size);
          break;
      }

      first = false;
    }

    if (out.type == constants.TYPE_EXTENDED && out.extended.hasAnim) {
      out.anim.frameCount = out.anim.frames.length;
    }

    return out;
  });

  function readMethod(arg29) {
    return readAsync.apply(this, arguments);
  }

  return readMethod;
})();

var defaultExport = {
  TYPE_LOSSY: constants.TYPE_LOSSY,
  TYPE_LOSSLESS: constants.TYPE_LOSSLESS,
  TYPE_EXTENDED: constants.TYPE_EXTENDED,
  Image
};
exports.default = defaultExport;
