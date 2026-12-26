var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x2) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x2, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x2)(function(x2) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x2 + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/d3-flextree/build/d3-flextree.js
var require_d3_flextree = __commonJS({
  "node_modules/d3-flextree/build/d3-flextree.js"(exports, module) {
    (function(global, factory) {
      typeof exports === "object" && typeof module !== "undefined" ? factory(exports) : typeof define === "function" && define.amd ? define(["exports"], factory) : factory(global.d3 = global.d3 || {});
    })(exports, (function(exports2) {
      "use strict";
      function count(node) {
        var sum = 0, children = node.children, i = children && children.length;
        if (!i) sum = 1;
        else while (--i >= 0) sum += children[i].value;
        node.value = sum;
      }
      function node_count() {
        return this.eachAfter(count);
      }
      function node_each(callback) {
        var node = this, current, next = [node], children, i, n2;
        do {
          current = next.reverse(), next = [];
          while (node = current.pop()) {
            callback(node), children = node.children;
            if (children) for (i = 0, n2 = children.length; i < n2; ++i) {
              next.push(children[i]);
            }
          }
        } while (next.length);
        return this;
      }
      function node_eachBefore(callback) {
        var node = this, nodes = [node], children, i;
        while (node = nodes.pop()) {
          callback(node), children = node.children;
          if (children) for (i = children.length - 1; i >= 0; --i) {
            nodes.push(children[i]);
          }
        }
        return this;
      }
      function node_eachAfter(callback) {
        var node = this, nodes = [node], next = [], children, i, n2;
        while (node = nodes.pop()) {
          next.push(node), children = node.children;
          if (children) for (i = 0, n2 = children.length; i < n2; ++i) {
            nodes.push(children[i]);
          }
        }
        while (node = next.pop()) {
          callback(node);
        }
        return this;
      }
      function node_sum(value) {
        return this.eachAfter(function(node) {
          var sum = +value(node.data) || 0, children = node.children, i = children && children.length;
          while (--i >= 0) sum += children[i].value;
          node.value = sum;
        });
      }
      function node_sort(compare) {
        return this.eachBefore(function(node) {
          if (node.children) {
            node.children.sort(compare);
          }
        });
      }
      function node_path(end) {
        var start = this, ancestor = leastCommonAncestor(start, end), nodes = [start];
        while (start !== ancestor) {
          start = start.parent;
          nodes.push(start);
        }
        var k2 = nodes.length;
        while (end !== ancestor) {
          nodes.splice(k2, 0, end);
          end = end.parent;
        }
        return nodes;
      }
      function leastCommonAncestor(a, b) {
        if (a === b) return a;
        var aNodes = a.ancestors(), bNodes = b.ancestors(), c = null;
        a = aNodes.pop();
        b = bNodes.pop();
        while (a === b) {
          c = a;
          a = aNodes.pop();
          b = bNodes.pop();
        }
        return c;
      }
      function node_ancestors() {
        var node = this, nodes = [node];
        while (node = node.parent) {
          nodes.push(node);
        }
        return nodes;
      }
      function node_descendants() {
        var nodes = [];
        this.each(function(node) {
          nodes.push(node);
        });
        return nodes;
      }
      function node_leaves() {
        var leaves = [];
        this.eachBefore(function(node) {
          if (!node.children) {
            leaves.push(node);
          }
        });
        return leaves;
      }
      function node_links() {
        var root = this, links = [];
        root.each(function(node) {
          if (node !== root) {
            links.push({ source: node.parent, target: node });
          }
        });
        return links;
      }
      function hierarchy(data, children) {
        var root = new Node(data), valued = +data.value && (root.value = data.value), node, nodes = [root], child, childs, i, n2;
        if (children == null) children = defaultChildren;
        while (node = nodes.pop()) {
          if (valued) node.value = +node.data.value;
          if ((childs = children(node.data)) && (n2 = childs.length)) {
            node.children = new Array(n2);
            for (i = n2 - 1; i >= 0; --i) {
              nodes.push(child = node.children[i] = new Node(childs[i]));
              child.parent = node;
              child.depth = node.depth + 1;
            }
          }
        }
        return root.eachBefore(computeHeight);
      }
      function node_copy() {
        return hierarchy(this).eachBefore(copyData);
      }
      function defaultChildren(d) {
        return d.children;
      }
      function copyData(node) {
        node.data = node.data.data;
      }
      function computeHeight(node) {
        var height = 0;
        do
          node.height = height;
        while ((node = node.parent) && node.height < ++height);
      }
      function Node(data) {
        this.data = data;
        this.depth = this.height = 0;
        this.parent = null;
      }
      Node.prototype = hierarchy.prototype = {
        constructor: Node,
        count: node_count,
        each: node_each,
        eachAfter: node_eachAfter,
        eachBefore: node_eachBefore,
        sum: node_sum,
        sort: node_sort,
        path: node_path,
        ancestors: node_ancestors,
        descendants: node_descendants,
        leaves: node_leaves,
        links: node_links,
        copy: node_copy
      };
      var name = "d3-flextree";
      var version = "2.1.2";
      var main = "build/d3-flextree.js";
      var module$1 = "index";
      var author = { "name": "Chris Maloney", "url": "http://chrismaloney.org" };
      var description = "Flexible tree layout algorithm that allows for variable node sizes.";
      var keywords = ["d3", "d3-module", "layout", "tree", "hierarchy", "d3-hierarchy", "plugin", "d3-plugin", "infovis", "visualization", "2d"];
      var homepage = "https://github.com/klortho/d3-flextree";
      var license = "WTFPL";
      var repository = { "type": "git", "url": "https://github.com/klortho/d3-flextree.git" };
      var scripts = { "clean": "rm -rf build demo test", "build:demo": "rollup -c --environment BUILD:demo", "build:dev": "rollup -c --environment BUILD:dev", "build:prod": "rollup -c --environment BUILD:prod", "build:test": "rollup -c --environment BUILD:test", "build": "rollup -c", "lint": "eslint index.js src", "test:main": "node test/bundle.js", "test:browser": "node test/browser-tests.js", "test": "npm-run-all test:*", "prepare": "npm-run-all clean build lint test" };
      var dependencies = { "d3-hierarchy": "^1.1.5" };
      var devDependencies = { "babel-plugin-external-helpers": "^6.22.0", "babel-preset-es2015-rollup": "^3.0.0", "d3": "^4.13.0", "d3-selection-multi": "^1.0.1", "eslint": "^4.19.1", "jsdom": "^11.6.2", "npm-run-all": "^4.1.2", "rollup": "^0.55.3", "rollup-plugin-babel": "^2.7.1", "rollup-plugin-commonjs": "^8.0.2", "rollup-plugin-copy": "^0.2.3", "rollup-plugin-json": "^2.3.0", "rollup-plugin-node-resolve": "^3.0.2", "rollup-plugin-uglify": "^3.0.0", "uglify-es": "^3.3.9" };
      var packageInfo = {
        name,
        version,
        main,
        module: module$1,
        author,
        description,
        keywords,
        homepage,
        license,
        repository,
        scripts,
        dependencies,
        devDependencies,
        "jsnext:main": "index"
      };
      var classCallCheck = function(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      };
      var createClass = /* @__PURE__ */ (function() {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function(Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor, staticProps);
          return Constructor;
        };
      })();
      var inherits = function(subClass, superClass) {
        if (typeof superClass !== "function" && superClass !== null) {
          throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
        }
        subClass.prototype = Object.create(superClass && superClass.prototype, {
          constructor: {
            value: subClass,
            enumerable: false,
            writable: true,
            configurable: true
          }
        });
        if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
      };
      var possibleConstructorReturn = function(self, call) {
        if (!self) {
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        }
        return call && (typeof call === "object" || typeof call === "function") ? call : self;
      };
      var slicedToArray = /* @__PURE__ */ (function() {
        function sliceIterator(arr, i) {
          var _arr = [];
          var _n = true;
          var _d = false;
          var _e2 = void 0;
          try {
            for (var _i = arr[Symbol.iterator](), _s; !(_n = (_s = _i.next()).done); _n = true) {
              _arr.push(_s.value);
              if (i && _arr.length === i) break;
            }
          } catch (err) {
            _d = true;
            _e2 = err;
          } finally {
            try {
              if (!_n && _i["return"]) _i["return"]();
            } finally {
              if (_d) throw _e2;
            }
          }
          return _arr;
        }
        return function(arr, i) {
          if (Array.isArray(arr)) {
            return arr;
          } else if (Symbol.iterator in Object(arr)) {
            return sliceIterator(arr, i);
          } else {
            throw new TypeError("Invalid attempt to destructure non-iterable instance");
          }
        };
      })();
      var version$1 = packageInfo.version;
      var defaults$1 = Object.freeze({
        children: function children(data) {
          return data.children;
        },
        nodeSize: function nodeSize(node) {
          return node.data.size;
        },
        spacing: 0
      });
      function flextree2(options) {
        var opts = Object.assign({}, defaults$1, options);
        function accessor(name$$1) {
          var opt = opts[name$$1];
          return typeof opt === "function" ? opt : function() {
            return opt;
          };
        }
        function layout(tree) {
          var wtree = wrap3(getWrapper(), tree, function(node) {
            return node.children;
          });
          wtree.update();
          return wtree.data;
        }
        function getFlexNode() {
          var nodeSize = accessor("nodeSize");
          var _spacing = accessor("spacing");
          return (function(_hierarchy$prototype$) {
            inherits(FlexNode, _hierarchy$prototype$);
            function FlexNode(data) {
              classCallCheck(this, FlexNode);
              return possibleConstructorReturn(this, (FlexNode.__proto__ || Object.getPrototypeOf(FlexNode)).call(this, data));
            }
            createClass(FlexNode, [{
              key: "copy",
              value: function copy() {
                var c = wrap3(this.constructor, this, function(node) {
                  return node.children;
                });
                c.each(function(node) {
                  return node.data = node.data.data;
                });
                return c;
              }
            }, {
              key: "spacing",
              value: function spacing(oNode) {
                return _spacing(this, oNode);
              }
            }, {
              key: "size",
              get: function get$$1() {
                return nodeSize(this);
              }
            }, {
              key: "nodes",
              get: function get$$1() {
                return this.descendants();
              }
            }, {
              key: "xSize",
              get: function get$$1() {
                return this.size[0];
              }
            }, {
              key: "ySize",
              get: function get$$1() {
                return this.size[1];
              }
            }, {
              key: "top",
              get: function get$$1() {
                return this.y;
              }
            }, {
              key: "bottom",
              get: function get$$1() {
                return this.y + this.ySize;
              }
            }, {
              key: "left",
              get: function get$$1() {
                return this.x - this.xSize / 2;
              }
            }, {
              key: "right",
              get: function get$$1() {
                return this.x + this.xSize / 2;
              }
            }, {
              key: "root",
              get: function get$$1() {
                var ancs = this.ancestors();
                return ancs[ancs.length - 1];
              }
            }, {
              key: "numChildren",
              get: function get$$1() {
                return this.hasChildren ? this.children.length : 0;
              }
            }, {
              key: "hasChildren",
              get: function get$$1() {
                return !this.noChildren;
              }
            }, {
              key: "noChildren",
              get: function get$$1() {
                return this.children === null;
              }
            }, {
              key: "firstChild",
              get: function get$$1() {
                return this.hasChildren ? this.children[0] : null;
              }
            }, {
              key: "lastChild",
              get: function get$$1() {
                return this.hasChildren ? this.children[this.numChildren - 1] : null;
              }
            }, {
              key: "extents",
              get: function get$$1() {
                return (this.children || []).reduce(function(acc, kid) {
                  return FlexNode.maxExtents(acc, kid.extents);
                }, this.nodeExtents);
              }
            }, {
              key: "nodeExtents",
              get: function get$$1() {
                return {
                  top: this.top,
                  bottom: this.bottom,
                  left: this.left,
                  right: this.right
                };
              }
            }], [{
              key: "maxExtents",
              value: function maxExtents(e0, e1) {
                return {
                  top: Math.min(e0.top, e1.top),
                  bottom: Math.max(e0.bottom, e1.bottom),
                  left: Math.min(e0.left, e1.left),
                  right: Math.max(e0.right, e1.right)
                };
              }
            }]);
            return FlexNode;
          })(hierarchy.prototype.constructor);
        }
        function getWrapper() {
          var FlexNode = getFlexNode();
          var nodeSize = accessor("nodeSize");
          var _spacing2 = accessor("spacing");
          return (function(_FlexNode) {
            inherits(_class3, _FlexNode);
            function _class3(data) {
              classCallCheck(this, _class3);
              var _this2 = possibleConstructorReturn(this, (_class3.__proto__ || Object.getPrototypeOf(_class3)).call(this, data));
              Object.assign(_this2, {
                x: 0,
                y: 0,
                relX: 0,
                prelim: 0,
                shift: 0,
                change: 0,
                lExt: _this2,
                lExtRelX: 0,
                lThr: null,
                rExt: _this2,
                rExtRelX: 0,
                rThr: null
              });
              return _this2;
            }
            createClass(_class3, [{
              key: "spacing",
              value: function spacing(oNode) {
                return _spacing2(this.data, oNode.data);
              }
            }, {
              key: "update",
              value: function update() {
                layoutChildren(this);
                resolveX(this);
                return this;
              }
            }, {
              key: "size",
              get: function get$$1() {
                return nodeSize(this.data);
              }
            }, {
              key: "x",
              get: function get$$1() {
                return this.data.x;
              },
              set: function set$$1(v) {
                this.data.x = v;
              }
            }, {
              key: "y",
              get: function get$$1() {
                return this.data.y;
              },
              set: function set$$1(v) {
                this.data.y = v;
              }
            }]);
            return _class3;
          })(FlexNode);
        }
        function wrap3(FlexClass, treeData, children) {
          var _wrap = function _wrap2(data, parent) {
            var node = new FlexClass(data);
            Object.assign(node, {
              parent,
              depth: parent === null ? 0 : parent.depth + 1,
              height: 0,
              length: 1
            });
            var kidsData = children(data) || [];
            node.children = kidsData.length === 0 ? null : kidsData.map(function(kd) {
              return _wrap2(kd, node);
            });
            if (node.children) {
              Object.assign(node, node.children.reduce(function(hl, kid) {
                return {
                  height: Math.max(hl.height, kid.height + 1),
                  length: hl.length + kid.length
                };
              }, node));
            }
            return node;
          };
          return _wrap(treeData, null);
        }
        Object.assign(layout, {
          nodeSize: function nodeSize(arg) {
            return arguments.length ? (opts.nodeSize = arg, layout) : opts.nodeSize;
          },
          spacing: function spacing(arg) {
            return arguments.length ? (opts.spacing = arg, layout) : opts.spacing;
          },
          children: function children(arg) {
            return arguments.length ? (opts.children = arg, layout) : opts.children;
          },
          hierarchy: function hierarchy2(treeData, children) {
            var kids = typeof children === "undefined" ? opts.children : children;
            return wrap3(getFlexNode(), treeData, kids);
          },
          dump: function dump(tree) {
            var nodeSize = accessor("nodeSize");
            var _dump = function _dump2(i0) {
              return function(node) {
                var i1 = i0 + "  ";
                var i2 = i0 + "    ";
                var x2 = node.x, y2 = node.y;
                var size = nodeSize(node);
                var kids = node.children || [];
                var kdumps = kids.length === 0 ? " " : "," + i1 + "children: [" + i2 + kids.map(_dump2(i2)).join(i2) + i1 + "]," + i0;
                return "{ size: [" + size.join(", ") + "]," + i1 + "x: " + x2 + ", y: " + y2 + kdumps + "},";
              };
            };
            return _dump("\n")(tree);
          }
        });
        return layout;
      }
      flextree2.version = version$1;
      var layoutChildren = function layoutChildren2(w) {
        var y2 = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0;
        w.y = y2;
        (w.children || []).reduce(function(acc, kid) {
          var _acc = slicedToArray(acc, 2), i = _acc[0], lastLows = _acc[1];
          layoutChildren2(kid, w.y + w.ySize);
          var lowY = (i === 0 ? kid.lExt : kid.rExt).bottom;
          if (i !== 0) separate(w, i, lastLows);
          var lows = updateLows(lowY, i, lastLows);
          return [i + 1, lows];
        }, [0, null]);
        shiftChange(w);
        positionRoot(w);
        return w;
      };
      var resolveX = function resolveX2(w, prevSum, parentX) {
        if (typeof prevSum === "undefined") {
          prevSum = -w.relX - w.prelim;
          parentX = 0;
        }
        var sum = prevSum + w.relX;
        w.relX = sum + w.prelim - parentX;
        w.prelim = 0;
        w.x = parentX + w.relX;
        (w.children || []).forEach(function(k2) {
          return resolveX2(k2, sum, w.x);
        });
        return w;
      };
      var shiftChange = function shiftChange2(w) {
        (w.children || []).reduce(function(acc, child) {
          var _acc2 = slicedToArray(acc, 2), lastShiftSum = _acc2[0], lastChangeSum = _acc2[1];
          var shiftSum = lastShiftSum + child.shift;
          var changeSum = lastChangeSum + shiftSum + child.change;
          child.relX += changeSum;
          return [shiftSum, changeSum];
        }, [0, 0]);
      };
      var separate = function separate2(w, i, lows) {
        var lSib = w.children[i - 1];
        var curSubtree = w.children[i];
        var rContour = lSib;
        var rSumMods = lSib.relX;
        var lContour = curSubtree;
        var lSumMods = curSubtree.relX;
        var isFirst = true;
        while (rContour && lContour) {
          if (rContour.bottom > lows.lowY) lows = lows.next;
          var dist = rSumMods + rContour.prelim - (lSumMods + lContour.prelim) + rContour.xSize / 2 + lContour.xSize / 2 + rContour.spacing(lContour);
          if (dist > 0 || dist < 0 && isFirst) {
            lSumMods += dist;
            moveSubtree$1(curSubtree, dist);
            distributeExtra(w, i, lows.index, dist);
          }
          isFirst = false;
          var rightBottom = rContour.bottom;
          var leftBottom = lContour.bottom;
          if (rightBottom <= leftBottom) {
            rContour = nextRContour(rContour);
            if (rContour) rSumMods += rContour.relX;
          }
          if (rightBottom >= leftBottom) {
            lContour = nextLContour(lContour);
            if (lContour) lSumMods += lContour.relX;
          }
        }
        if (!rContour && lContour) setLThr(w, i, lContour, lSumMods);
        else if (rContour && !lContour) setRThr(w, i, rContour, rSumMods);
      };
      var moveSubtree$1 = function moveSubtree(subtree, distance) {
        subtree.relX += distance;
        subtree.lExtRelX += distance;
        subtree.rExtRelX += distance;
      };
      var distributeExtra = function distributeExtra2(w, curSubtreeI, leftSibI, dist) {
        var curSubtree = w.children[curSubtreeI];
        var n2 = curSubtreeI - leftSibI;
        if (n2 > 1) {
          var delta = dist / n2;
          w.children[leftSibI + 1].shift += delta;
          curSubtree.shift -= delta;
          curSubtree.change -= dist - delta;
        }
      };
      var nextLContour = function nextLContour2(w) {
        return w.hasChildren ? w.firstChild : w.lThr;
      };
      var nextRContour = function nextRContour2(w) {
        return w.hasChildren ? w.lastChild : w.rThr;
      };
      var setLThr = function setLThr2(w, i, lContour, lSumMods) {
        var firstChild = w.firstChild;
        var lExt = firstChild.lExt;
        var curSubtree = w.children[i];
        lExt.lThr = lContour;
        var diff = lSumMods - lContour.relX - firstChild.lExtRelX;
        lExt.relX += diff;
        lExt.prelim -= diff;
        firstChild.lExt = curSubtree.lExt;
        firstChild.lExtRelX = curSubtree.lExtRelX;
      };
      var setRThr = function setRThr2(w, i, rContour, rSumMods) {
        var curSubtree = w.children[i];
        var rExt = curSubtree.rExt;
        var lSib = w.children[i - 1];
        rExt.rThr = rContour;
        var diff = rSumMods - rContour.relX - curSubtree.rExtRelX;
        rExt.relX += diff;
        rExt.prelim -= diff;
        curSubtree.rExt = lSib.rExt;
        curSubtree.rExtRelX = lSib.rExtRelX;
      };
      var positionRoot = function positionRoot2(w) {
        if (w.hasChildren) {
          var k0 = w.firstChild;
          var kf = w.lastChild;
          var prelim = (k0.prelim + k0.relX - k0.xSize / 2 + kf.relX + kf.prelim + kf.xSize / 2) / 2;
          Object.assign(w, {
            prelim,
            lExt: k0.lExt,
            lExtRelX: k0.lExtRelX,
            rExt: kf.rExt,
            rExtRelX: kf.rExtRelX
          });
        }
      };
      var updateLows = function updateLows2(lowY, index, lastLows) {
        while (lastLows !== null && lowY >= lastLows.lowY) {
          lastLows = lastLows.next;
        }
        return {
          lowY,
          index,
          next: lastLows
        };
      };
      exports2.flextree = flextree2;
      Object.defineProperty(exports2, "__esModule", { value: true });
    }));
  }
});

// node_modules/punycode.js/punycode.js
var require_punycode = __commonJS({
  "node_modules/punycode.js/punycode.js"(exports, module) {
    "use strict";
    var maxInt = 2147483647;
    var base = 36;
    var tMin = 1;
    var tMax = 26;
    var skew = 38;
    var damp = 700;
    var initialBias = 72;
    var initialN = 128;
    var delimiter = "-";
    var regexPunycode = /^xn--/;
    var regexNonASCII = /[^\0-\x7F]/;
    var regexSeparators = /[\x2E\u3002\uFF0E\uFF61]/g;
    var errors = {
      "overflow": "Overflow: input needs wider integers to process",
      "not-basic": "Illegal input >= 0x80 (not a basic code point)",
      "invalid-input": "Invalid input"
    };
    var baseMinusTMin = base - tMin;
    var floor = Math.floor;
    var stringFromCharCode = String.fromCharCode;
    function error(type) {
      throw new RangeError(errors[type]);
    }
    function map(array, callback) {
      const result = [];
      let length = array.length;
      while (length--) {
        result[length] = callback(array[length]);
      }
      return result;
    }
    function mapDomain(domain, callback) {
      const parts = domain.split("@");
      let result = "";
      if (parts.length > 1) {
        result = parts[0] + "@";
        domain = parts[1];
      }
      domain = domain.replace(regexSeparators, ".");
      const labels = domain.split(".");
      const encoded = map(labels, callback).join(".");
      return result + encoded;
    }
    function ucs2decode(string) {
      const output = [];
      let counter = 0;
      const length = string.length;
      while (counter < length) {
        const value = string.charCodeAt(counter++);
        if (value >= 55296 && value <= 56319 && counter < length) {
          const extra = string.charCodeAt(counter++);
          if ((extra & 64512) == 56320) {
            output.push(((value & 1023) << 10) + (extra & 1023) + 65536);
          } else {
            output.push(value);
            counter--;
          }
        } else {
          output.push(value);
        }
      }
      return output;
    }
    var ucs2encode = (codePoints) => String.fromCodePoint(...codePoints);
    var basicToDigit = function(codePoint) {
      if (codePoint >= 48 && codePoint < 58) {
        return 26 + (codePoint - 48);
      }
      if (codePoint >= 65 && codePoint < 91) {
        return codePoint - 65;
      }
      if (codePoint >= 97 && codePoint < 123) {
        return codePoint - 97;
      }
      return base;
    };
    var digitToBasic = function(digit, flag) {
      return digit + 22 + 75 * (digit < 26) - ((flag != 0) << 5);
    };
    var adapt = function(delta, numPoints, firstTime) {
      let k2 = 0;
      delta = firstTime ? floor(delta / damp) : delta >> 1;
      delta += floor(delta / numPoints);
      for (; delta > baseMinusTMin * tMax >> 1; k2 += base) {
        delta = floor(delta / baseMinusTMin);
      }
      return floor(k2 + (baseMinusTMin + 1) * delta / (delta + skew));
    };
    var decode2 = function(input) {
      const output = [];
      const inputLength = input.length;
      let i = 0;
      let n2 = initialN;
      let bias = initialBias;
      let basic = input.lastIndexOf(delimiter);
      if (basic < 0) {
        basic = 0;
      }
      for (let j2 = 0; j2 < basic; ++j2) {
        if (input.charCodeAt(j2) >= 128) {
          error("not-basic");
        }
        output.push(input.charCodeAt(j2));
      }
      for (let index = basic > 0 ? basic + 1 : 0; index < inputLength; ) {
        const oldi = i;
        for (let w = 1, k2 = base; ; k2 += base) {
          if (index >= inputLength) {
            error("invalid-input");
          }
          const digit = basicToDigit(input.charCodeAt(index++));
          if (digit >= base) {
            error("invalid-input");
          }
          if (digit > floor((maxInt - i) / w)) {
            error("overflow");
          }
          i += digit * w;
          const t = k2 <= bias ? tMin : k2 >= bias + tMax ? tMax : k2 - bias;
          if (digit < t) {
            break;
          }
          const baseMinusT = base - t;
          if (w > floor(maxInt / baseMinusT)) {
            error("overflow");
          }
          w *= baseMinusT;
        }
        const out = output.length + 1;
        bias = adapt(i - oldi, out, oldi == 0);
        if (floor(i / out) > maxInt - n2) {
          error("overflow");
        }
        n2 += floor(i / out);
        i %= out;
        output.splice(i++, 0, n2);
      }
      return String.fromCodePoint(...output);
    };
    var encode2 = function(input) {
      const output = [];
      input = ucs2decode(input);
      const inputLength = input.length;
      let n2 = initialN;
      let delta = 0;
      let bias = initialBias;
      for (const currentValue of input) {
        if (currentValue < 128) {
          output.push(stringFromCharCode(currentValue));
        }
      }
      const basicLength = output.length;
      let handledCPCount = basicLength;
      if (basicLength) {
        output.push(delimiter);
      }
      while (handledCPCount < inputLength) {
        let m = maxInt;
        for (const currentValue of input) {
          if (currentValue >= n2 && currentValue < m) {
            m = currentValue;
          }
        }
        const handledCPCountPlusOne = handledCPCount + 1;
        if (m - n2 > floor((maxInt - delta) / handledCPCountPlusOne)) {
          error("overflow");
        }
        delta += (m - n2) * handledCPCountPlusOne;
        n2 = m;
        for (const currentValue of input) {
          if (currentValue < n2 && ++delta > maxInt) {
            error("overflow");
          }
          if (currentValue === n2) {
            let q2 = delta;
            for (let k2 = base; ; k2 += base) {
              const t = k2 <= bias ? tMin : k2 >= bias + tMax ? tMax : k2 - bias;
              if (q2 < t) {
                break;
              }
              const qMinusT = q2 - t;
              const baseMinusT = base - t;
              output.push(
                stringFromCharCode(digitToBasic(t + qMinusT % baseMinusT, 0))
              );
              q2 = floor(qMinusT / baseMinusT);
            }
            output.push(stringFromCharCode(digitToBasic(q2, 0)));
            bias = adapt(delta, handledCPCountPlusOne, handledCPCount === basicLength);
            delta = 0;
            ++handledCPCount;
          }
        }
        ++delta;
        ++n2;
      }
      return output.join("");
    };
    var toUnicode = function(input) {
      return mapDomain(input, function(string) {
        return regexPunycode.test(string) ? decode2(string.slice(4).toLowerCase()) : string;
      });
    };
    var toASCII = function(input) {
      return mapDomain(input, function(string) {
        return regexNonASCII.test(string) ? "xn--" + encode2(string) : string;
      });
    };
    var punycode2 = {
      /**
       * A string representing the current Punycode.js version number.
       * @memberOf punycode
       * @type String
       */
      "version": "2.3.1",
      /**
       * An object of methods to convert from JavaScript's internal character
       * representation (UCS-2) to Unicode code points, and back.
       * @see <https://mathiasbynens.be/notes/javascript-encoding>
       * @memberOf punycode
       * @type Object
       */
      "ucs2": {
        "decode": ucs2decode,
        "encode": ucs2encode
      },
      "decode": decode2,
      "encode": encode2,
      "toASCII": toASCII,
      "toUnicode": toUnicode
    };
    module.exports = punycode2;
  }
});

// node_modules/yaml/dist/nodes/identity.js
var require_identity = __commonJS({
  "node_modules/yaml/dist/nodes/identity.js"(exports) {
    "use strict";
    var ALIAS = /* @__PURE__ */ Symbol.for("yaml.alias");
    var DOC = /* @__PURE__ */ Symbol.for("yaml.document");
    var MAP2 = /* @__PURE__ */ Symbol.for("yaml.map");
    var PAIR = /* @__PURE__ */ Symbol.for("yaml.pair");
    var SCALAR = /* @__PURE__ */ Symbol.for("yaml.scalar");
    var SEQ = /* @__PURE__ */ Symbol.for("yaml.seq");
    var NODE_TYPE = /* @__PURE__ */ Symbol.for("yaml.node.type");
    var isAlias = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === ALIAS;
    var isDocument = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === DOC;
    var isMap = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === MAP2;
    var isPair = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === PAIR;
    var isScalar = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SCALAR;
    var isSeq = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SEQ;
    function isCollection(node) {
      if (node && typeof node === "object")
        switch (node[NODE_TYPE]) {
          case MAP2:
          case SEQ:
            return true;
        }
      return false;
    }
    function isNode(node) {
      if (node && typeof node === "object")
        switch (node[NODE_TYPE]) {
          case ALIAS:
          case MAP2:
          case SCALAR:
          case SEQ:
            return true;
        }
      return false;
    }
    var hasAnchor = (node) => (isScalar(node) || isCollection(node)) && !!node.anchor;
    exports.ALIAS = ALIAS;
    exports.DOC = DOC;
    exports.MAP = MAP2;
    exports.NODE_TYPE = NODE_TYPE;
    exports.PAIR = PAIR;
    exports.SCALAR = SCALAR;
    exports.SEQ = SEQ;
    exports.hasAnchor = hasAnchor;
    exports.isAlias = isAlias;
    exports.isCollection = isCollection;
    exports.isDocument = isDocument;
    exports.isMap = isMap;
    exports.isNode = isNode;
    exports.isPair = isPair;
    exports.isScalar = isScalar;
    exports.isSeq = isSeq;
  }
});

// node_modules/yaml/dist/visit.js
var require_visit = __commonJS({
  "node_modules/yaml/dist/visit.js"(exports) {
    "use strict";
    var identity = require_identity();
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove node");
    function visit(node, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node)) {
        const cd = visit_(null, node.contents, visitor_, Object.freeze([node]));
        if (cd === REMOVE)
          node.contents = null;
      } else
        visit_(null, node, visitor_, Object.freeze([]));
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP;
    visit.REMOVE = REMOVE;
    function visit_(key, node, visitor, path5) {
      const ctrl = callVisitor(key, node, visitor, path5);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path5, ctrl);
        return visit_(key, ctrl, visitor, path5);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node)) {
          path5 = Object.freeze(path5.concat(node));
          for (let i = 0; i < node.items.length; ++i) {
            const ci = visit_(i, node.items[i], visitor, path5);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node.items.splice(i, 1);
              i -= 1;
            }
          }
        } else if (identity.isPair(node)) {
          path5 = Object.freeze(path5.concat(node));
          const ck = visit_("key", node.key, visitor, path5);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node.key = null;
          const cv = visit_("value", node.value, visitor, path5);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node.value = null;
        }
      }
      return ctrl;
    }
    async function visitAsync(node, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node)) {
        const cd = await visitAsync_(null, node.contents, visitor_, Object.freeze([node]));
        if (cd === REMOVE)
          node.contents = null;
      } else
        await visitAsync_(null, node, visitor_, Object.freeze([]));
    }
    visitAsync.BREAK = BREAK;
    visitAsync.SKIP = SKIP;
    visitAsync.REMOVE = REMOVE;
    async function visitAsync_(key, node, visitor, path5) {
      const ctrl = await callVisitor(key, node, visitor, path5);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path5, ctrl);
        return visitAsync_(key, ctrl, visitor, path5);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node)) {
          path5 = Object.freeze(path5.concat(node));
          for (let i = 0; i < node.items.length; ++i) {
            const ci = await visitAsync_(i, node.items[i], visitor, path5);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node.items.splice(i, 1);
              i -= 1;
            }
          }
        } else if (identity.isPair(node)) {
          path5 = Object.freeze(path5.concat(node));
          const ck = await visitAsync_("key", node.key, visitor, path5);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node.key = null;
          const cv = await visitAsync_("value", node.value, visitor, path5);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node.value = null;
        }
      }
      return ctrl;
    }
    function initVisitor(visitor) {
      if (typeof visitor === "object" && (visitor.Collection || visitor.Node || visitor.Value)) {
        return Object.assign({
          Alias: visitor.Node,
          Map: visitor.Node,
          Scalar: visitor.Node,
          Seq: visitor.Node
        }, visitor.Value && {
          Map: visitor.Value,
          Scalar: visitor.Value,
          Seq: visitor.Value
        }, visitor.Collection && {
          Map: visitor.Collection,
          Seq: visitor.Collection
        }, visitor);
      }
      return visitor;
    }
    function callVisitor(key, node, visitor, path5) {
      if (typeof visitor === "function")
        return visitor(key, node, path5);
      if (identity.isMap(node))
        return visitor.Map?.(key, node, path5);
      if (identity.isSeq(node))
        return visitor.Seq?.(key, node, path5);
      if (identity.isPair(node))
        return visitor.Pair?.(key, node, path5);
      if (identity.isScalar(node))
        return visitor.Scalar?.(key, node, path5);
      if (identity.isAlias(node))
        return visitor.Alias?.(key, node, path5);
      return void 0;
    }
    function replaceNode(key, path5, node) {
      const parent = path5[path5.length - 1];
      if (identity.isCollection(parent)) {
        parent.items[key] = node;
      } else if (identity.isPair(parent)) {
        if (key === "key")
          parent.key = node;
        else
          parent.value = node;
      } else if (identity.isDocument(parent)) {
        parent.contents = node;
      } else {
        const pt2 = identity.isAlias(parent) ? "alias" : "scalar";
        throw new Error(`Cannot replace node with ${pt2} parent`);
      }
    }
    exports.visit = visit;
    exports.visitAsync = visitAsync;
  }
});

// node_modules/yaml/dist/doc/directives.js
var require_directives = __commonJS({
  "node_modules/yaml/dist/doc/directives.js"(exports) {
    "use strict";
    var identity = require_identity();
    var visit = require_visit();
    var escapeChars = {
      "!": "%21",
      ",": "%2C",
      "[": "%5B",
      "]": "%5D",
      "{": "%7B",
      "}": "%7D"
    };
    var escapeTagName = (tn) => tn.replace(/[!,[\]{}]/g, (ch) => escapeChars[ch]);
    var Directives = class _Directives {
      constructor(yaml, tags) {
        this.docStart = null;
        this.docEnd = false;
        this.yaml = Object.assign({}, _Directives.defaultYaml, yaml);
        this.tags = Object.assign({}, _Directives.defaultTags, tags);
      }
      clone() {
        const copy = new _Directives(this.yaml, this.tags);
        copy.docStart = this.docStart;
        return copy;
      }
      /**
       * During parsing, get a Directives instance for the current document and
       * update the stream state according to the current version's spec.
       */
      atDocument() {
        const res = new _Directives(this.yaml, this.tags);
        switch (this.yaml.version) {
          case "1.1":
            this.atNextDocument = true;
            break;
          case "1.2":
            this.atNextDocument = false;
            this.yaml = {
              explicit: _Directives.defaultYaml.explicit,
              version: "1.2"
            };
            this.tags = Object.assign({}, _Directives.defaultTags);
            break;
        }
        return res;
      }
      /**
       * @param onError - May be called even if the action was successful
       * @returns `true` on success
       */
      add(line, onError) {
        if (this.atNextDocument) {
          this.yaml = { explicit: _Directives.defaultYaml.explicit, version: "1.1" };
          this.tags = Object.assign({}, _Directives.defaultTags);
          this.atNextDocument = false;
        }
        const parts = line.trim().split(/[ \t]+/);
        const name = parts.shift();
        switch (name) {
          case "%TAG": {
            if (parts.length !== 2) {
              onError(0, "%TAG directive should contain exactly two parts");
              if (parts.length < 2)
                return false;
            }
            const [handle, prefix] = parts;
            this.tags[handle] = prefix;
            return true;
          }
          case "%YAML": {
            this.yaml.explicit = true;
            if (parts.length !== 1) {
              onError(0, "%YAML directive should contain exactly one part");
              return false;
            }
            const [version] = parts;
            if (version === "1.1" || version === "1.2") {
              this.yaml.version = version;
              return true;
            } else {
              const isValid = /^\d+\.\d+$/.test(version);
              onError(6, `Unsupported YAML version ${version}`, isValid);
              return false;
            }
          }
          default:
            onError(0, `Unknown directive ${name}`, true);
            return false;
        }
      }
      /**
       * Resolves a tag, matching handles to those defined in %TAG directives.
       *
       * @returns Resolved tag, which may also be the non-specific tag `'!'` or a
       *   `'!local'` tag, or `null` if unresolvable.
       */
      tagName(source, onError) {
        if (source === "!")
          return "!";
        if (source[0] !== "!") {
          onError(`Not a valid tag: ${source}`);
          return null;
        }
        if (source[1] === "<") {
          const verbatim = source.slice(2, -1);
          if (verbatim === "!" || verbatim === "!!") {
            onError(`Verbatim tags aren't resolved, so ${source} is invalid.`);
            return null;
          }
          if (source[source.length - 1] !== ">")
            onError("Verbatim tags must end with a >");
          return verbatim;
        }
        const [, handle, suffix] = source.match(/^(.*!)([^!]*)$/s);
        if (!suffix)
          onError(`The ${source} tag has no suffix`);
        const prefix = this.tags[handle];
        if (prefix) {
          try {
            return prefix + decodeURIComponent(suffix);
          } catch (error) {
            onError(String(error));
            return null;
          }
        }
        if (handle === "!")
          return source;
        onError(`Could not resolve tag: ${source}`);
        return null;
      }
      /**
       * Given a fully resolved tag, returns its printable string form,
       * taking into account current tag prefixes and defaults.
       */
      tagString(tag) {
        for (const [handle, prefix] of Object.entries(this.tags)) {
          if (tag.startsWith(prefix))
            return handle + escapeTagName(tag.substring(prefix.length));
        }
        return tag[0] === "!" ? tag : `!<${tag}>`;
      }
      toString(doc) {
        const lines = this.yaml.explicit ? [`%YAML ${this.yaml.version || "1.2"}`] : [];
        const tagEntries = Object.entries(this.tags);
        let tagNames;
        if (doc && tagEntries.length > 0 && identity.isNode(doc.contents)) {
          const tags = {};
          visit.visit(doc.contents, (_key, node) => {
            if (identity.isNode(node) && node.tag)
              tags[node.tag] = true;
          });
          tagNames = Object.keys(tags);
        } else
          tagNames = [];
        for (const [handle, prefix] of tagEntries) {
          if (handle === "!!" && prefix === "tag:yaml.org,2002:")
            continue;
          if (!doc || tagNames.some((tn) => tn.startsWith(prefix)))
            lines.push(`%TAG ${handle} ${prefix}`);
        }
        return lines.join("\n");
      }
    };
    Directives.defaultYaml = { explicit: false, version: "1.2" };
    Directives.defaultTags = { "!!": "tag:yaml.org,2002:" };
    exports.Directives = Directives;
  }
});

// node_modules/yaml/dist/doc/anchors.js
var require_anchors = __commonJS({
  "node_modules/yaml/dist/doc/anchors.js"(exports) {
    "use strict";
    var identity = require_identity();
    var visit = require_visit();
    function anchorIsValid(anchor) {
      if (/[\x00-\x19\s,[\]{}]/.test(anchor)) {
        const sa = JSON.stringify(anchor);
        const msg = `Anchor must not contain whitespace or control characters: ${sa}`;
        throw new Error(msg);
      }
      return true;
    }
    function anchorNames(root) {
      const anchors = /* @__PURE__ */ new Set();
      visit.visit(root, {
        Value(_key, node) {
          if (node.anchor)
            anchors.add(node.anchor);
        }
      });
      return anchors;
    }
    function findNewAnchor(prefix, exclude) {
      for (let i = 1; true; ++i) {
        const name = `${prefix}${i}`;
        if (!exclude.has(name))
          return name;
      }
    }
    function createNodeAnchors(doc, prefix) {
      const aliasObjects = [];
      const sourceObjects = /* @__PURE__ */ new Map();
      let prevAnchors = null;
      return {
        onAnchor: (source) => {
          aliasObjects.push(source);
          prevAnchors ?? (prevAnchors = anchorNames(doc));
          const anchor = findNewAnchor(prefix, prevAnchors);
          prevAnchors.add(anchor);
          return anchor;
        },
        /**
         * With circular references, the source node is only resolved after all
         * of its child nodes are. This is why anchors are set only after all of
         * the nodes have been created.
         */
        setAnchors: () => {
          for (const source of aliasObjects) {
            const ref = sourceObjects.get(source);
            if (typeof ref === "object" && ref.anchor && (identity.isScalar(ref.node) || identity.isCollection(ref.node))) {
              ref.node.anchor = ref.anchor;
            } else {
              const error = new Error("Failed to resolve repeated object (this should not happen)");
              error.source = source;
              throw error;
            }
          }
        },
        sourceObjects
      };
    }
    exports.anchorIsValid = anchorIsValid;
    exports.anchorNames = anchorNames;
    exports.createNodeAnchors = createNodeAnchors;
    exports.findNewAnchor = findNewAnchor;
  }
});

// node_modules/yaml/dist/doc/applyReviver.js
var require_applyReviver = __commonJS({
  "node_modules/yaml/dist/doc/applyReviver.js"(exports) {
    "use strict";
    function applyReviver(reviver, obj, key, val) {
      if (val && typeof val === "object") {
        if (Array.isArray(val)) {
          for (let i = 0, len = val.length; i < len; ++i) {
            const v0 = val[i];
            const v1 = applyReviver(reviver, val, String(i), v0);
            if (v1 === void 0)
              delete val[i];
            else if (v1 !== v0)
              val[i] = v1;
          }
        } else if (val instanceof Map) {
          for (const k2 of Array.from(val.keys())) {
            const v0 = val.get(k2);
            const v1 = applyReviver(reviver, val, k2, v0);
            if (v1 === void 0)
              val.delete(k2);
            else if (v1 !== v0)
              val.set(k2, v1);
          }
        } else if (val instanceof Set) {
          for (const v0 of Array.from(val)) {
            const v1 = applyReviver(reviver, val, v0, v0);
            if (v1 === void 0)
              val.delete(v0);
            else if (v1 !== v0) {
              val.delete(v0);
              val.add(v1);
            }
          }
        } else {
          for (const [k2, v0] of Object.entries(val)) {
            const v1 = applyReviver(reviver, val, k2, v0);
            if (v1 === void 0)
              delete val[k2];
            else if (v1 !== v0)
              val[k2] = v1;
          }
        }
      }
      return reviver.call(obj, key, val);
    }
    exports.applyReviver = applyReviver;
  }
});

// node_modules/yaml/dist/nodes/toJS.js
var require_toJS = __commonJS({
  "node_modules/yaml/dist/nodes/toJS.js"(exports) {
    "use strict";
    var identity = require_identity();
    function toJS(value, arg, ctx) {
      if (Array.isArray(value))
        return value.map((v, i) => toJS(v, String(i), ctx));
      if (value && typeof value.toJSON === "function") {
        if (!ctx || !identity.hasAnchor(value))
          return value.toJSON(arg, ctx);
        const data = { aliasCount: 0, count: 1, res: void 0 };
        ctx.anchors.set(value, data);
        ctx.onCreate = (res2) => {
          data.res = res2;
          delete ctx.onCreate;
        };
        const res = value.toJSON(arg, ctx);
        if (ctx.onCreate)
          ctx.onCreate(res);
        return res;
      }
      if (typeof value === "bigint" && !ctx?.keep)
        return Number(value);
      return value;
    }
    exports.toJS = toJS;
  }
});

// node_modules/yaml/dist/nodes/Node.js
var require_Node = __commonJS({
  "node_modules/yaml/dist/nodes/Node.js"(exports) {
    "use strict";
    var applyReviver = require_applyReviver();
    var identity = require_identity();
    var toJS = require_toJS();
    var NodeBase = class {
      constructor(type) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: type });
      }
      /** Create a copy of this node.  */
      clone() {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** A plain JavaScript representation of this node. */
      toJS(doc, { mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        if (!identity.isDocument(doc))
          throw new TypeError("A document argument is required");
        const ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc,
          keep: true,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this, "", ctx);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
    };
    exports.NodeBase = NodeBase;
  }
});

// node_modules/yaml/dist/nodes/Alias.js
var require_Alias = __commonJS({
  "node_modules/yaml/dist/nodes/Alias.js"(exports) {
    "use strict";
    var anchors = require_anchors();
    var visit = require_visit();
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var Alias = class extends Node.NodeBase {
      constructor(source) {
        super(identity.ALIAS);
        this.source = source;
        Object.defineProperty(this, "tag", {
          set() {
            throw new Error("Alias nodes cannot have tags");
          }
        });
      }
      /**
       * Resolve the value of this alias within `doc`, finding the last
       * instance of the `source` anchor before this node.
       */
      resolve(doc, ctx) {
        if (ctx?.maxAliasCount === 0)
          throw new ReferenceError("Alias resolution is disabled");
        let nodes;
        if (ctx?.aliasResolveCache) {
          nodes = ctx.aliasResolveCache;
        } else {
          nodes = [];
          visit.visit(doc, {
            Node: (_key, node) => {
              if (identity.isAlias(node) || identity.hasAnchor(node))
                nodes.push(node);
            }
          });
          if (ctx)
            ctx.aliasResolveCache = nodes;
        }
        let found = void 0;
        for (const node of nodes) {
          if (node === this)
            break;
          if (node.anchor === this.source)
            found = node;
        }
        if (found && ctx) {
          const { anchors: anchors2, doc: doc2, maxAliasCount } = ctx;
          let data = anchors2.get(found);
          if (!data) {
            toJS.toJS(found, null, ctx);
            data = anchors2.get(found);
          }
          if (data?.res === void 0) {
            const msg = "This should not happen: Alias anchor was not resolved?";
            throw new ReferenceError(msg);
          }
          if (maxAliasCount >= 0) {
            data.count += 1;
            if (data.aliasCount === 0)
              data.aliasCount = getAliasCount(doc2, found, anchors2);
            if (data.count * data.aliasCount > maxAliasCount) {
              const msg = "Excessive alias count indicates a resource exhaustion attack";
              throw new ReferenceError(msg);
            }
          }
        }
        return found;
      }
      toJSON(_arg, ctx) {
        if (!ctx)
          return { source: this.source };
        const source = this.resolve(ctx.doc, ctx);
        if (!source) {
          const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
          throw new ReferenceError(msg);
        }
        return ctx.anchors.get(source).res;
      }
      toString(ctx, _onComment, _onChompKeep) {
        const src = `*${this.source}`;
        if (ctx) {
          anchors.anchorIsValid(this.source);
          if (ctx.options.verifyAliasOrder && !ctx.anchors.has(this.source)) {
            const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
            throw new Error(msg);
          }
          if (ctx.implicitKey)
            return `${src} `;
        }
        return src;
      }
    };
    function getAliasCount(doc, node, anchors2) {
      if (identity.isAlias(node)) {
        const source = node.resolve(doc);
        const anchor = anchors2 && source && anchors2.get(source);
        return anchor ? anchor.count * anchor.aliasCount : 0;
      } else if (identity.isCollection(node)) {
        let count = 0;
        for (const item of node.items) {
          const c = getAliasCount(doc, item, anchors2);
          if (c > count)
            count = c;
        }
        return count;
      } else if (identity.isPair(node)) {
        const kc = getAliasCount(doc, node.key, anchors2);
        const vc = getAliasCount(doc, node.value, anchors2);
        return Math.max(kc, vc);
      }
      return 1;
    }
    exports.Alias = Alias;
  }
});

// node_modules/yaml/dist/nodes/Scalar.js
var require_Scalar = __commonJS({
  "node_modules/yaml/dist/nodes/Scalar.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var isScalarValue = (value) => !value || typeof value !== "function" && typeof value !== "object";
    var Scalar = class extends Node.NodeBase {
      constructor(value) {
        super(identity.SCALAR);
        this.value = value;
      }
      toJSON(arg, ctx) {
        return ctx?.keep ? this.value : toJS.toJS(this.value, arg, ctx);
      }
      toString() {
        return String(this.value);
      }
    };
    Scalar.BLOCK_FOLDED = "BLOCK_FOLDED";
    Scalar.BLOCK_LITERAL = "BLOCK_LITERAL";
    Scalar.PLAIN = "PLAIN";
    Scalar.QUOTE_DOUBLE = "QUOTE_DOUBLE";
    Scalar.QUOTE_SINGLE = "QUOTE_SINGLE";
    exports.Scalar = Scalar;
    exports.isScalarValue = isScalarValue;
  }
});

// node_modules/yaml/dist/doc/createNode.js
var require_createNode = __commonJS({
  "node_modules/yaml/dist/doc/createNode.js"(exports) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var defaultTagPrefix = "tag:yaml.org,2002:";
    function findTagObject(value, tagName, tags) {
      if (tagName) {
        const match2 = tags.filter((t) => t.tag === tagName);
        const tagObj = match2.find((t) => !t.format) ?? match2[0];
        if (!tagObj)
          throw new Error(`Tag ${tagName} not found`);
        return tagObj;
      }
      return tags.find((t) => t.identify?.(value) && !t.format);
    }
    function createNode(value, tagName, ctx) {
      if (identity.isDocument(value))
        value = value.contents;
      if (identity.isNode(value))
        return value;
      if (identity.isPair(value)) {
        const map = ctx.schema[identity.MAP].createNode?.(ctx.schema, null, ctx);
        map.items.push(value);
        return map;
      }
      if (value instanceof String || value instanceof Number || value instanceof Boolean || typeof BigInt !== "undefined" && value instanceof BigInt) {
        value = value.valueOf();
      }
      const { aliasDuplicateObjects, onAnchor, onTagObj, schema, sourceObjects } = ctx;
      let ref = void 0;
      if (aliasDuplicateObjects && value && typeof value === "object") {
        ref = sourceObjects.get(value);
        if (ref) {
          ref.anchor ?? (ref.anchor = onAnchor(value));
          return new Alias.Alias(ref.anchor);
        } else {
          ref = { anchor: null, node: null };
          sourceObjects.set(value, ref);
        }
      }
      if (tagName?.startsWith("!!"))
        tagName = defaultTagPrefix + tagName.slice(2);
      let tagObj = findTagObject(value, tagName, schema.tags);
      if (!tagObj) {
        if (value && typeof value.toJSON === "function") {
          value = value.toJSON();
        }
        if (!value || typeof value !== "object") {
          const node2 = new Scalar.Scalar(value);
          if (ref)
            ref.node = node2;
          return node2;
        }
        tagObj = value instanceof Map ? schema[identity.MAP] : Symbol.iterator in Object(value) ? schema[identity.SEQ] : schema[identity.MAP];
      }
      if (onTagObj) {
        onTagObj(tagObj);
        delete ctx.onTagObj;
      }
      const node = tagObj?.createNode ? tagObj.createNode(ctx.schema, value, ctx) : typeof tagObj?.nodeClass?.from === "function" ? tagObj.nodeClass.from(ctx.schema, value, ctx) : new Scalar.Scalar(value);
      if (tagName)
        node.tag = tagName;
      else if (!tagObj.default)
        node.tag = tagObj.tag;
      if (ref)
        ref.node = node;
      return node;
    }
    exports.createNode = createNode;
  }
});

// node_modules/yaml/dist/nodes/Collection.js
var require_Collection = __commonJS({
  "node_modules/yaml/dist/nodes/Collection.js"(exports) {
    "use strict";
    var createNode = require_createNode();
    var identity = require_identity();
    var Node = require_Node();
    function collectionFromPath(schema, path5, value) {
      let v = value;
      for (let i = path5.length - 1; i >= 0; --i) {
        const k2 = path5[i];
        if (typeof k2 === "number" && Number.isInteger(k2) && k2 >= 0) {
          const a = [];
          a[k2] = v;
          v = a;
        } else {
          v = /* @__PURE__ */ new Map([[k2, v]]);
        }
      }
      return createNode.createNode(v, void 0, {
        aliasDuplicateObjects: false,
        keepUndefined: false,
        onAnchor: () => {
          throw new Error("This should not happen, please report a bug.");
        },
        schema,
        sourceObjects: /* @__PURE__ */ new Map()
      });
    }
    var isEmptyPath = (path5) => path5 == null || typeof path5 === "object" && !!path5[Symbol.iterator]().next().done;
    var Collection = class extends Node.NodeBase {
      constructor(type, schema) {
        super(type);
        Object.defineProperty(this, "schema", {
          value: schema,
          configurable: true,
          enumerable: false,
          writable: true
        });
      }
      /**
       * Create a copy of this collection.
       *
       * @param schema - If defined, overwrites the original's schema
       */
      clone(schema) {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (schema)
          copy.schema = schema;
        copy.items = copy.items.map((it2) => identity.isNode(it2) || identity.isPair(it2) ? it2.clone(schema) : it2);
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /**
       * Adds a value to the collection. For `!!map` and `!!omap` the value must
       * be a Pair instance or a `{ key, value }` object, which may not have a key
       * that already exists in the map.
       */
      addIn(path5, value) {
        if (isEmptyPath(path5))
          this.add(value);
        else {
          const [key, ...rest] = path5;
          const node = this.get(key, true);
          if (identity.isCollection(node))
            node.addIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
      /**
       * Removes a value from the collection.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path5) {
        const [key, ...rest] = path5;
        if (rest.length === 0)
          return this.delete(key);
        const node = this.get(key, true);
        if (identity.isCollection(node))
          return node.deleteIn(rest);
        else
          throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path5, keepScalar) {
        const [key, ...rest] = path5;
        const node = this.get(key, true);
        if (rest.length === 0)
          return !keepScalar && identity.isScalar(node) ? node.value : node;
        else
          return identity.isCollection(node) ? node.getIn(rest, keepScalar) : void 0;
      }
      hasAllNullValues(allowScalar) {
        return this.items.every((node) => {
          if (!identity.isPair(node))
            return false;
          const n2 = node.value;
          return n2 == null || allowScalar && identity.isScalar(n2) && n2.value == null && !n2.commentBefore && !n2.comment && !n2.tag;
        });
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       */
      hasIn(path5) {
        const [key, ...rest] = path5;
        if (rest.length === 0)
          return this.has(key);
        const node = this.get(key, true);
        return identity.isCollection(node) ? node.hasIn(rest) : false;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path5, value) {
        const [key, ...rest] = path5;
        if (rest.length === 0) {
          this.set(key, value);
        } else {
          const node = this.get(key, true);
          if (identity.isCollection(node))
            node.setIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
    };
    exports.Collection = Collection;
    exports.collectionFromPath = collectionFromPath;
    exports.isEmptyPath = isEmptyPath;
  }
});

// node_modules/yaml/dist/stringify/stringifyComment.js
var require_stringifyComment = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyComment.js"(exports) {
    "use strict";
    var stringifyComment = (str) => str.replace(/^(?!$)(?: $)?/gm, "#");
    function indentComment(comment2, indent) {
      if (/^\n+$/.test(comment2))
        return comment2.substring(1);
      return indent ? comment2.replace(/^(?! *$)/gm, indent) : comment2;
    }
    var lineComment = (str, indent, comment2) => str.endsWith("\n") ? indentComment(comment2, indent) : comment2.includes("\n") ? "\n" + indentComment(comment2, indent) : (str.endsWith(" ") ? "" : " ") + comment2;
    exports.indentComment = indentComment;
    exports.lineComment = lineComment;
    exports.stringifyComment = stringifyComment;
  }
});

// node_modules/yaml/dist/stringify/foldFlowLines.js
var require_foldFlowLines = __commonJS({
  "node_modules/yaml/dist/stringify/foldFlowLines.js"(exports) {
    "use strict";
    var FOLD_FLOW = "flow";
    var FOLD_BLOCK = "block";
    var FOLD_QUOTED = "quoted";
    function foldFlowLines(text2, indent, mode = "flow", { indentAtStart, lineWidth: lineWidth2 = 80, minContentWidth = 20, onFold, onOverflow } = {}) {
      if (!lineWidth2 || lineWidth2 < 0)
        return text2;
      if (lineWidth2 < minContentWidth)
        minContentWidth = 0;
      const endStep = Math.max(1 + minContentWidth, 1 + lineWidth2 - indent.length);
      if (text2.length <= endStep)
        return text2;
      const folds = [];
      const escapedFolds = {};
      let end = lineWidth2 - indent.length;
      if (typeof indentAtStart === "number") {
        if (indentAtStart > lineWidth2 - Math.max(2, minContentWidth))
          folds.push(0);
        else
          end = lineWidth2 - indentAtStart;
      }
      let split = void 0;
      let prev = void 0;
      let overflow = false;
      let i = -1;
      let escStart = -1;
      let escEnd = -1;
      if (mode === FOLD_BLOCK) {
        i = consumeMoreIndentedLines(text2, i, indent.length);
        if (i !== -1)
          end = i + endStep;
      }
      for (let ch; ch = text2[i += 1]; ) {
        if (mode === FOLD_QUOTED && ch === "\\") {
          escStart = i;
          switch (text2[i + 1]) {
            case "x":
              i += 3;
              break;
            case "u":
              i += 5;
              break;
            case "U":
              i += 9;
              break;
            default:
              i += 1;
          }
          escEnd = i;
        }
        if (ch === "\n") {
          if (mode === FOLD_BLOCK)
            i = consumeMoreIndentedLines(text2, i, indent.length);
          end = i + indent.length + endStep;
          split = void 0;
        } else {
          if (ch === " " && prev && prev !== " " && prev !== "\n" && prev !== "	") {
            const next = text2[i + 1];
            if (next && next !== " " && next !== "\n" && next !== "	")
              split = i;
          }
          if (i >= end) {
            if (split) {
              folds.push(split);
              end = split + endStep;
              split = void 0;
            } else if (mode === FOLD_QUOTED) {
              while (prev === " " || prev === "	") {
                prev = ch;
                ch = text2[i += 1];
                overflow = true;
              }
              const j2 = i > escEnd + 1 ? i - 2 : escStart - 1;
              if (escapedFolds[j2])
                return text2;
              folds.push(j2);
              escapedFolds[j2] = true;
              end = j2 + endStep;
              split = void 0;
            } else {
              overflow = true;
            }
          }
        }
        prev = ch;
      }
      if (overflow && onOverflow)
        onOverflow();
      if (folds.length === 0)
        return text2;
      if (onFold)
        onFold();
      let res = text2.slice(0, folds[0]);
      for (let i2 = 0; i2 < folds.length; ++i2) {
        const fold = folds[i2];
        const end2 = folds[i2 + 1] || text2.length;
        if (fold === 0)
          res = `
${indent}${text2.slice(0, end2)}`;
        else {
          if (mode === FOLD_QUOTED && escapedFolds[fold])
            res += `${text2[fold]}\\`;
          res += `
${indent}${text2.slice(fold + 1, end2)}`;
        }
      }
      return res;
    }
    function consumeMoreIndentedLines(text2, i, indent) {
      let end = i;
      let start = i + 1;
      let ch = text2[start];
      while (ch === " " || ch === "	") {
        if (i < start + indent) {
          ch = text2[++i];
        } else {
          do {
            ch = text2[++i];
          } while (ch && ch !== "\n");
          end = i;
          start = i + 1;
          ch = text2[start];
        }
      }
      return end;
    }
    exports.FOLD_BLOCK = FOLD_BLOCK;
    exports.FOLD_FLOW = FOLD_FLOW;
    exports.FOLD_QUOTED = FOLD_QUOTED;
    exports.foldFlowLines = foldFlowLines;
  }
});

// node_modules/yaml/dist/stringify/stringifyString.js
var require_stringifyString = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyString.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var foldFlowLines = require_foldFlowLines();
    var getFoldOptions = (ctx, isBlock) => ({
      indentAtStart: isBlock ? ctx.indent.length : ctx.indentAtStart,
      lineWidth: ctx.options.lineWidth,
      minContentWidth: ctx.options.minContentWidth
    });
    var containsDocumentMarker = (str) => /^(%|---|\.\.\.)/m.test(str);
    function lineLengthOverLimit(str, lineWidth2, indentLength) {
      if (!lineWidth2 || lineWidth2 < 0)
        return false;
      const limit = lineWidth2 - indentLength;
      const strLen = str.length;
      if (strLen <= limit)
        return false;
      for (let i = 0, start = 0; i < strLen; ++i) {
        if (str[i] === "\n") {
          if (i - start > limit)
            return true;
          start = i + 1;
          if (strLen - start <= limit)
            return false;
        }
      }
      return true;
    }
    function doubleQuotedString(value, ctx) {
      const json = JSON.stringify(value);
      if (ctx.options.doubleQuotedAsJSON)
        return json;
      const { implicitKey } = ctx;
      const minMultiLineLength = ctx.options.doubleQuotedMinMultiLineLength;
      const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
      let str = "";
      let start = 0;
      for (let i = 0, ch = json[i]; ch; ch = json[++i]) {
        if (ch === " " && json[i + 1] === "\\" && json[i + 2] === "n") {
          str += json.slice(start, i) + "\\ ";
          i += 1;
          start = i;
          ch = "\\";
        }
        if (ch === "\\")
          switch (json[i + 1]) {
            case "u":
              {
                str += json.slice(start, i);
                const code2 = json.substr(i + 2, 4);
                switch (code2) {
                  case "0000":
                    str += "\\0";
                    break;
                  case "0007":
                    str += "\\a";
                    break;
                  case "000b":
                    str += "\\v";
                    break;
                  case "001b":
                    str += "\\e";
                    break;
                  case "0085":
                    str += "\\N";
                    break;
                  case "00a0":
                    str += "\\_";
                    break;
                  case "2028":
                    str += "\\L";
                    break;
                  case "2029":
                    str += "\\P";
                    break;
                  default:
                    if (code2.substr(0, 2) === "00")
                      str += "\\x" + code2.substr(2);
                    else
                      str += json.substr(i, 6);
                }
                i += 5;
                start = i + 1;
              }
              break;
            case "n":
              if (implicitKey || json[i + 2] === '"' || json.length < minMultiLineLength) {
                i += 1;
              } else {
                str += json.slice(start, i) + "\n\n";
                while (json[i + 2] === "\\" && json[i + 3] === "n" && json[i + 4] !== '"') {
                  str += "\n";
                  i += 2;
                }
                str += indent;
                if (json[i + 2] === " ")
                  str += "\\";
                i += 1;
                start = i + 1;
              }
              break;
            default:
              i += 1;
          }
      }
      str = start ? str + json.slice(start) : json;
      return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_QUOTED, getFoldOptions(ctx, false));
    }
    function singleQuotedString(value, ctx) {
      if (ctx.options.singleQuote === false || ctx.implicitKey && value.includes("\n") || /[ \t]\n|\n[ \t]/.test(value))
        return doubleQuotedString(value, ctx);
      const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
      const res = "'" + value.replace(/'/g, "''").replace(/\n+/g, `$&
${indent}`) + "'";
      return ctx.implicitKey ? res : foldFlowLines.foldFlowLines(res, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
    }
    function quotedString(value, ctx) {
      const { singleQuote } = ctx.options;
      let qs;
      if (singleQuote === false)
        qs = doubleQuotedString;
      else {
        const hasDouble = value.includes('"');
        const hasSingle = value.includes("'");
        if (hasDouble && !hasSingle)
          qs = singleQuotedString;
        else if (hasSingle && !hasDouble)
          qs = doubleQuotedString;
        else
          qs = singleQuote ? singleQuotedString : doubleQuotedString;
      }
      return qs(value, ctx);
    }
    var blockEndNewlines;
    try {
      blockEndNewlines = new RegExp("(^|(?<!\n))\n+(?!\n|$)", "g");
    } catch {
      blockEndNewlines = /\n+(?!\n|$)/g;
    }
    function blockString({ comment: comment2, type, value }, ctx, onComment, onChompKeep) {
      const { blockQuote, commentString, lineWidth: lineWidth2 } = ctx.options;
      if (!blockQuote || /\n[\t ]+$/.test(value)) {
        return quotedString(value, ctx);
      }
      const indent = ctx.indent || (ctx.forceBlockIndent || containsDocumentMarker(value) ? "  " : "");
      const literal = blockQuote === "literal" ? true : blockQuote === "folded" || type === Scalar.Scalar.BLOCK_FOLDED ? false : type === Scalar.Scalar.BLOCK_LITERAL ? true : !lineLengthOverLimit(value, lineWidth2, indent.length);
      if (!value)
        return literal ? "|\n" : ">\n";
      let chomp;
      let endStart;
      for (endStart = value.length; endStart > 0; --endStart) {
        const ch = value[endStart - 1];
        if (ch !== "\n" && ch !== "	" && ch !== " ")
          break;
      }
      let end = value.substring(endStart);
      const endNlPos = end.indexOf("\n");
      if (endNlPos === -1) {
        chomp = "-";
      } else if (value === end || endNlPos !== end.length - 1) {
        chomp = "+";
        if (onChompKeep)
          onChompKeep();
      } else {
        chomp = "";
      }
      if (end) {
        value = value.slice(0, -end.length);
        if (end[end.length - 1] === "\n")
          end = end.slice(0, -1);
        end = end.replace(blockEndNewlines, `$&${indent}`);
      }
      let startWithSpace = false;
      let startEnd;
      let startNlPos = -1;
      for (startEnd = 0; startEnd < value.length; ++startEnd) {
        const ch = value[startEnd];
        if (ch === " ")
          startWithSpace = true;
        else if (ch === "\n")
          startNlPos = startEnd;
        else
          break;
      }
      let start = value.substring(0, startNlPos < startEnd ? startNlPos + 1 : startEnd);
      if (start) {
        value = value.substring(start.length);
        start = start.replace(/\n+/g, `$&${indent}`);
      }
      const indentSize = indent ? "2" : "1";
      let header = (startWithSpace ? indentSize : "") + chomp;
      if (comment2) {
        header += " " + commentString(comment2.replace(/ ?[\r\n]+/g, " "));
        if (onComment)
          onComment();
      }
      if (!literal) {
        const foldedValue = value.replace(/\n+/g, "\n$&").replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g, "$1$2").replace(/\n+/g, `$&${indent}`);
        let literalFallback = false;
        const foldOptions = getFoldOptions(ctx, true);
        if (blockQuote !== "folded" && type !== Scalar.Scalar.BLOCK_FOLDED) {
          foldOptions.onOverflow = () => {
            literalFallback = true;
          };
        }
        const body = foldFlowLines.foldFlowLines(`${start}${foldedValue}${end}`, indent, foldFlowLines.FOLD_BLOCK, foldOptions);
        if (!literalFallback)
          return `>${header}
${indent}${body}`;
      }
      value = value.replace(/\n+/g, `$&${indent}`);
      return `|${header}
${indent}${start}${value}${end}`;
    }
    function plainString(item, ctx, onComment, onChompKeep) {
      const { type, value } = item;
      const { actualString, implicitKey, indent, indentStep, inFlow } = ctx;
      if (implicitKey && value.includes("\n") || inFlow && /[[\]{},]/.test(value)) {
        return quotedString(value, ctx);
      }
      if (/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(value)) {
        return implicitKey || inFlow || !value.includes("\n") ? quotedString(value, ctx) : blockString(item, ctx, onComment, onChompKeep);
      }
      if (!implicitKey && !inFlow && type !== Scalar.Scalar.PLAIN && value.includes("\n")) {
        return blockString(item, ctx, onComment, onChompKeep);
      }
      if (containsDocumentMarker(value)) {
        if (indent === "") {
          ctx.forceBlockIndent = true;
          return blockString(item, ctx, onComment, onChompKeep);
        } else if (implicitKey && indent === indentStep) {
          return quotedString(value, ctx);
        }
      }
      const str = value.replace(/\n+/g, `$&
${indent}`);
      if (actualString) {
        const test2 = (tag) => tag.default && tag.tag !== "tag:yaml.org,2002:str" && tag.test?.test(str);
        const { compat, tags } = ctx.doc.schema;
        if (tags.some(test2) || compat?.some(test2))
          return quotedString(value, ctx);
      }
      return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
    }
    function stringifyString(item, ctx, onComment, onChompKeep) {
      const { implicitKey, inFlow } = ctx;
      const ss = typeof item.value === "string" ? item : Object.assign({}, item, { value: String(item.value) });
      let { type } = item;
      if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
        if (/[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(ss.value))
          type = Scalar.Scalar.QUOTE_DOUBLE;
      }
      const _stringify = (_type) => {
        switch (_type) {
          case Scalar.Scalar.BLOCK_FOLDED:
          case Scalar.Scalar.BLOCK_LITERAL:
            return implicitKey || inFlow ? quotedString(ss.value, ctx) : blockString(ss, ctx, onComment, onChompKeep);
          case Scalar.Scalar.QUOTE_DOUBLE:
            return doubleQuotedString(ss.value, ctx);
          case Scalar.Scalar.QUOTE_SINGLE:
            return singleQuotedString(ss.value, ctx);
          case Scalar.Scalar.PLAIN:
            return plainString(ss, ctx, onComment, onChompKeep);
          default:
            return null;
        }
      };
      let res = _stringify(type);
      if (res === null) {
        const { defaultKeyType, defaultStringType } = ctx.options;
        const t = implicitKey && defaultKeyType || defaultStringType;
        res = _stringify(t);
        if (res === null)
          throw new Error(`Unsupported default string type ${t}`);
      }
      return res;
    }
    exports.stringifyString = stringifyString;
  }
});

// node_modules/yaml/dist/stringify/stringify.js
var require_stringify = __commonJS({
  "node_modules/yaml/dist/stringify/stringify.js"(exports) {
    "use strict";
    var anchors = require_anchors();
    var identity = require_identity();
    var stringifyComment = require_stringifyComment();
    var stringifyString = require_stringifyString();
    function createStringifyContext(doc, options) {
      const opt = Object.assign({
        blockQuote: true,
        commentString: stringifyComment.stringifyComment,
        defaultKeyType: null,
        defaultStringType: "PLAIN",
        directives: null,
        doubleQuotedAsJSON: false,
        doubleQuotedMinMultiLineLength: 40,
        falseStr: "false",
        flowCollectionPadding: true,
        indentSeq: true,
        lineWidth: 80,
        minContentWidth: 20,
        nullStr: "null",
        simpleKeys: false,
        singleQuote: null,
        trailingComma: false,
        trueStr: "true",
        verifyAliasOrder: true
      }, doc.schema.toStringOptions, options);
      let inFlow;
      switch (opt.collectionStyle) {
        case "block":
          inFlow = false;
          break;
        case "flow":
          inFlow = true;
          break;
        default:
          inFlow = null;
      }
      return {
        anchors: /* @__PURE__ */ new Set(),
        doc,
        flowCollectionPadding: opt.flowCollectionPadding ? " " : "",
        indent: "",
        indentStep: typeof opt.indent === "number" ? " ".repeat(opt.indent) : "  ",
        inFlow,
        options: opt
      };
    }
    function getTagObject(tags, item) {
      if (item.tag) {
        const match2 = tags.filter((t) => t.tag === item.tag);
        if (match2.length > 0)
          return match2.find((t) => t.format === item.format) ?? match2[0];
      }
      let tagObj = void 0;
      let obj;
      if (identity.isScalar(item)) {
        obj = item.value;
        let match2 = tags.filter((t) => t.identify?.(obj));
        if (match2.length > 1) {
          const testMatch = match2.filter((t) => t.test);
          if (testMatch.length > 0)
            match2 = testMatch;
        }
        tagObj = match2.find((t) => t.format === item.format) ?? match2.find((t) => !t.format);
      } else {
        obj = item;
        tagObj = tags.find((t) => t.nodeClass && obj instanceof t.nodeClass);
      }
      if (!tagObj) {
        const name = obj?.constructor?.name ?? (obj === null ? "null" : typeof obj);
        throw new Error(`Tag not resolved for ${name} value`);
      }
      return tagObj;
    }
    function stringifyProps(node, tagObj, { anchors: anchors$1, doc }) {
      if (!doc.directives)
        return "";
      const props = [];
      const anchor = (identity.isScalar(node) || identity.isCollection(node)) && node.anchor;
      if (anchor && anchors.anchorIsValid(anchor)) {
        anchors$1.add(anchor);
        props.push(`&${anchor}`);
      }
      const tag = node.tag ?? (tagObj.default ? null : tagObj.tag);
      if (tag)
        props.push(doc.directives.tagString(tag));
      return props.join(" ");
    }
    function stringify(item, ctx, onComment, onChompKeep) {
      if (identity.isPair(item))
        return item.toString(ctx, onComment, onChompKeep);
      if (identity.isAlias(item)) {
        if (ctx.doc.directives)
          return item.toString(ctx);
        if (ctx.resolvedAliases?.has(item)) {
          throw new TypeError(`Cannot stringify circular structure without alias nodes`);
        } else {
          if (ctx.resolvedAliases)
            ctx.resolvedAliases.add(item);
          else
            ctx.resolvedAliases = /* @__PURE__ */ new Set([item]);
          item = item.resolve(ctx.doc);
        }
      }
      let tagObj = void 0;
      const node = identity.isNode(item) ? item : ctx.doc.createNode(item, { onTagObj: (o) => tagObj = o });
      tagObj ?? (tagObj = getTagObject(ctx.doc.schema.tags, node));
      const props = stringifyProps(node, tagObj, ctx);
      if (props.length > 0)
        ctx.indentAtStart = (ctx.indentAtStart ?? 0) + props.length + 1;
      const str = typeof tagObj.stringify === "function" ? tagObj.stringify(node, ctx, onComment, onChompKeep) : identity.isScalar(node) ? stringifyString.stringifyString(node, ctx, onComment, onChompKeep) : node.toString(ctx, onComment, onChompKeep);
      if (!props)
        return str;
      return identity.isScalar(node) || str[0] === "{" || str[0] === "[" ? `${props} ${str}` : `${props}
${ctx.indent}${str}`;
    }
    exports.createStringifyContext = createStringifyContext;
    exports.stringify = stringify;
  }
});

// node_modules/yaml/dist/stringify/stringifyPair.js
var require_stringifyPair = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyPair.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyPair({ key, value }, ctx, onComment, onChompKeep) {
      const { allNullValues, doc, indent, indentStep, options: { commentString, indentSeq, simpleKeys } } = ctx;
      let keyComment = identity.isNode(key) && key.comment || null;
      if (simpleKeys) {
        if (keyComment) {
          throw new Error("With simple keys, key nodes cannot have comments");
        }
        if (identity.isCollection(key) || !identity.isNode(key) && typeof key === "object") {
          const msg = "With simple keys, collection cannot be used as a key value";
          throw new Error(msg);
        }
      }
      let explicitKey = !simpleKeys && (!key || keyComment && value == null && !ctx.inFlow || identity.isCollection(key) || (identity.isScalar(key) ? key.type === Scalar.Scalar.BLOCK_FOLDED || key.type === Scalar.Scalar.BLOCK_LITERAL : typeof key === "object"));
      ctx = Object.assign({}, ctx, {
        allNullValues: false,
        implicitKey: !explicitKey && (simpleKeys || !allNullValues),
        indent: indent + indentStep
      });
      let keyCommentDone = false;
      let chompKeep = false;
      let str = stringify.stringify(key, ctx, () => keyCommentDone = true, () => chompKeep = true);
      if (!explicitKey && !ctx.inFlow && str.length > 1024) {
        if (simpleKeys)
          throw new Error("With simple keys, single line scalar must not span more than 1024 characters");
        explicitKey = true;
      }
      if (ctx.inFlow) {
        if (allNullValues || value == null) {
          if (keyCommentDone && onComment)
            onComment();
          return str === "" ? "?" : explicitKey ? `? ${str}` : str;
        }
      } else if (allNullValues && !simpleKeys || value == null && explicitKey) {
        str = `? ${str}`;
        if (keyComment && !keyCommentDone) {
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
        } else if (chompKeep && onChompKeep)
          onChompKeep();
        return str;
      }
      if (keyCommentDone)
        keyComment = null;
      if (explicitKey) {
        if (keyComment)
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
        str = `? ${str}
${indent}:`;
      } else {
        str = `${str}:`;
        if (keyComment)
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
      }
      let vsb, vcb, valueComment;
      if (identity.isNode(value)) {
        vsb = !!value.spaceBefore;
        vcb = value.commentBefore;
        valueComment = value.comment;
      } else {
        vsb = false;
        vcb = null;
        valueComment = null;
        if (value && typeof value === "object")
          value = doc.createNode(value);
      }
      ctx.implicitKey = false;
      if (!explicitKey && !keyComment && identity.isScalar(value))
        ctx.indentAtStart = str.length + 1;
      chompKeep = false;
      if (!indentSeq && indentStep.length >= 2 && !ctx.inFlow && !explicitKey && identity.isSeq(value) && !value.flow && !value.tag && !value.anchor) {
        ctx.indent = ctx.indent.substring(2);
      }
      let valueCommentDone = false;
      const valueStr = stringify.stringify(value, ctx, () => valueCommentDone = true, () => chompKeep = true);
      let ws = " ";
      if (keyComment || vsb || vcb) {
        ws = vsb ? "\n" : "";
        if (vcb) {
          const cs = commentString(vcb);
          ws += `
${stringifyComment.indentComment(cs, ctx.indent)}`;
        }
        if (valueStr === "" && !ctx.inFlow) {
          if (ws === "\n" && valueComment)
            ws = "\n\n";
        } else {
          ws += `
${ctx.indent}`;
        }
      } else if (!explicitKey && identity.isCollection(value)) {
        const vs0 = valueStr[0];
        const nl0 = valueStr.indexOf("\n");
        const hasNewline = nl0 !== -1;
        const flow = ctx.inFlow ?? value.flow ?? value.items.length === 0;
        if (hasNewline || !flow) {
          let hasPropsLine = false;
          if (hasNewline && (vs0 === "&" || vs0 === "!")) {
            let sp0 = valueStr.indexOf(" ");
            if (vs0 === "&" && sp0 !== -1 && sp0 < nl0 && valueStr[sp0 + 1] === "!") {
              sp0 = valueStr.indexOf(" ", sp0 + 1);
            }
            if (sp0 === -1 || nl0 < sp0)
              hasPropsLine = true;
          }
          if (!hasPropsLine)
            ws = `
${ctx.indent}`;
        }
      } else if (valueStr === "" || valueStr[0] === "\n") {
        ws = "";
      }
      str += ws + valueStr;
      if (ctx.inFlow) {
        if (valueCommentDone && onComment)
          onComment();
      } else if (valueComment && !valueCommentDone) {
        str += stringifyComment.lineComment(str, ctx.indent, commentString(valueComment));
      } else if (chompKeep && onChompKeep) {
        onChompKeep();
      }
      return str;
    }
    exports.stringifyPair = stringifyPair;
  }
});

// node_modules/yaml/dist/log.js
var require_log = __commonJS({
  "node_modules/yaml/dist/log.js"(exports) {
    "use strict";
    var node_process = __require("process");
    function debug(logLevel, ...messages) {
      if (logLevel === "debug")
        console.log(...messages);
    }
    function warn(logLevel, warning) {
      if (logLevel === "debug" || logLevel === "warn") {
        if (typeof node_process.emitWarning === "function")
          node_process.emitWarning(warning);
        else
          console.warn(warning);
      }
    }
    exports.debug = debug;
    exports.warn = warn;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/merge.js
var require_merge = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/merge.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var MERGE_KEY = "<<";
    var merge = {
      identify: (value) => value === MERGE_KEY || typeof value === "symbol" && value.description === MERGE_KEY,
      default: "key",
      tag: "tag:yaml.org,2002:merge",
      test: /^<<$/,
      resolve: () => Object.assign(new Scalar.Scalar(Symbol(MERGE_KEY)), {
        addToJSMap: addMergeToJSMap
      }),
      stringify: () => MERGE_KEY
    };
    var isMergeKey = (ctx, key) => (merge.identify(key) || identity.isScalar(key) && (!key.type || key.type === Scalar.Scalar.PLAIN) && merge.identify(key.value)) && ctx?.doc.schema.tags.some((tag) => tag.tag === merge.tag && tag.default);
    function addMergeToJSMap(ctx, map, value) {
      const source = resolveAliasValue(ctx, value);
      if (identity.isSeq(source))
        for (const it2 of source.items)
          mergeValue(ctx, map, it2);
      else if (Array.isArray(source))
        for (const it2 of source)
          mergeValue(ctx, map, it2);
      else
        mergeValue(ctx, map, source);
    }
    function mergeValue(ctx, map, value) {
      const source = resolveAliasValue(ctx, value);
      if (!identity.isMap(source))
        throw new Error("Merge sources must be maps or map aliases");
      const srcMap = source.toJSON(null, ctx, Map);
      for (const [key, value2] of srcMap) {
        if (map instanceof Map) {
          if (!map.has(key))
            map.set(key, value2);
        } else if (map instanceof Set) {
          map.add(key);
        } else if (!Object.prototype.hasOwnProperty.call(map, key)) {
          Object.defineProperty(map, key, {
            value: value2,
            writable: true,
            enumerable: true,
            configurable: true
          });
        }
      }
      return map;
    }
    function resolveAliasValue(ctx, value) {
      return ctx && identity.isAlias(value) ? value.resolve(ctx.doc, ctx) : value;
    }
    exports.addMergeToJSMap = addMergeToJSMap;
    exports.isMergeKey = isMergeKey;
    exports.merge = merge;
  }
});

// node_modules/yaml/dist/nodes/addPairToJSMap.js
var require_addPairToJSMap = __commonJS({
  "node_modules/yaml/dist/nodes/addPairToJSMap.js"(exports) {
    "use strict";
    var log = require_log();
    var merge = require_merge();
    var stringify = require_stringify();
    var identity = require_identity();
    var toJS = require_toJS();
    function addPairToJSMap(ctx, map, { key, value }) {
      if (identity.isNode(key) && key.addToJSMap)
        key.addToJSMap(ctx, map, value);
      else if (merge.isMergeKey(ctx, key))
        merge.addMergeToJSMap(ctx, map, value);
      else {
        const jsKey = toJS.toJS(key, "", ctx);
        if (map instanceof Map) {
          map.set(jsKey, toJS.toJS(value, jsKey, ctx));
        } else if (map instanceof Set) {
          map.add(jsKey);
        } else {
          const stringKey = stringifyKey(key, jsKey, ctx);
          const jsValue = toJS.toJS(value, stringKey, ctx);
          if (stringKey in map)
            Object.defineProperty(map, stringKey, {
              value: jsValue,
              writable: true,
              enumerable: true,
              configurable: true
            });
          else
            map[stringKey] = jsValue;
        }
      }
      return map;
    }
    function stringifyKey(key, jsKey, ctx) {
      if (jsKey === null)
        return "";
      if (typeof jsKey !== "object")
        return String(jsKey);
      if (identity.isNode(key) && ctx?.doc) {
        const strCtx = stringify.createStringifyContext(ctx.doc, {});
        strCtx.anchors = /* @__PURE__ */ new Set();
        for (const node of ctx.anchors.keys())
          strCtx.anchors.add(node.anchor);
        strCtx.inFlow = true;
        strCtx.inStringifyKey = true;
        const strKey = key.toString(strCtx);
        if (!ctx.mapKeyWarned) {
          let jsonStr = JSON.stringify(strKey);
          if (jsonStr.length > 40)
            jsonStr = jsonStr.substring(0, 36) + '..."';
          log.warn(ctx.doc.options.logLevel, `Keys with collection values will be stringified due to JS Object restrictions: ${jsonStr}. Set mapAsMap: true to use object keys.`);
          ctx.mapKeyWarned = true;
        }
        return strKey;
      }
      return JSON.stringify(jsKey);
    }
    exports.addPairToJSMap = addPairToJSMap;
  }
});

// node_modules/yaml/dist/nodes/Pair.js
var require_Pair = __commonJS({
  "node_modules/yaml/dist/nodes/Pair.js"(exports) {
    "use strict";
    var createNode = require_createNode();
    var stringifyPair = require_stringifyPair();
    var addPairToJSMap = require_addPairToJSMap();
    var identity = require_identity();
    function createPair(key, value, ctx) {
      const k2 = createNode.createNode(key, void 0, ctx);
      const v = createNode.createNode(value, void 0, ctx);
      return new Pair(k2, v);
    }
    var Pair = class _Pair {
      constructor(key, value = null) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.PAIR });
        this.key = key;
        this.value = value;
      }
      clone(schema) {
        let { key, value } = this;
        if (identity.isNode(key))
          key = key.clone(schema);
        if (identity.isNode(value))
          value = value.clone(schema);
        return new _Pair(key, value);
      }
      toJSON(_2, ctx) {
        const pair = ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        return addPairToJSMap.addPairToJSMap(ctx, pair, this);
      }
      toString(ctx, onComment, onChompKeep) {
        return ctx?.doc ? stringifyPair.stringifyPair(this, ctx, onComment, onChompKeep) : JSON.stringify(this);
      }
    };
    exports.Pair = Pair;
    exports.createPair = createPair;
  }
});

// node_modules/yaml/dist/stringify/stringifyCollection.js
var require_stringifyCollection = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyCollection.js"(exports) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyCollection(collection, ctx, options) {
      const flow = ctx.inFlow ?? collection.flow;
      const stringify2 = flow ? stringifyFlowCollection : stringifyBlockCollection;
      return stringify2(collection, ctx, options);
    }
    function stringifyBlockCollection({ comment: comment2, items }, ctx, { blockItemPrefix, flowChars, itemIndent, onChompKeep, onComment }) {
      const { indent, options: { commentString } } = ctx;
      const itemCtx = Object.assign({}, ctx, { indent: itemIndent, type: null });
      let chompKeep = false;
      const lines = [];
      for (let i = 0; i < items.length; ++i) {
        const item = items[i];
        let comment3 = null;
        if (identity.isNode(item)) {
          if (!chompKeep && item.spaceBefore)
            lines.push("");
          addCommentBefore(ctx, lines, item.commentBefore, chompKeep);
          if (item.comment)
            comment3 = item.comment;
        } else if (identity.isPair(item)) {
          const ik = identity.isNode(item.key) ? item.key : null;
          if (ik) {
            if (!chompKeep && ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx, lines, ik.commentBefore, chompKeep);
          }
        }
        chompKeep = false;
        let str2 = stringify.stringify(item, itemCtx, () => comment3 = null, () => chompKeep = true);
        if (comment3)
          str2 += stringifyComment.lineComment(str2, itemIndent, commentString(comment3));
        if (chompKeep && comment3)
          chompKeep = false;
        lines.push(blockItemPrefix + str2);
      }
      let str;
      if (lines.length === 0) {
        str = flowChars.start + flowChars.end;
      } else {
        str = lines[0];
        for (let i = 1; i < lines.length; ++i) {
          const line = lines[i];
          str += line ? `
${indent}${line}` : "\n";
        }
      }
      if (comment2) {
        str += "\n" + stringifyComment.indentComment(commentString(comment2), indent);
        if (onComment)
          onComment();
      } else if (chompKeep && onChompKeep)
        onChompKeep();
      return str;
    }
    function stringifyFlowCollection({ items }, ctx, { flowChars, itemIndent }) {
      const { indent, indentStep, flowCollectionPadding: fcPadding, options: { commentString } } = ctx;
      itemIndent += indentStep;
      const itemCtx = Object.assign({}, ctx, {
        indent: itemIndent,
        inFlow: true,
        type: null
      });
      let reqNewline = false;
      let linesAtValue = 0;
      const lines = [];
      for (let i = 0; i < items.length; ++i) {
        const item = items[i];
        let comment2 = null;
        if (identity.isNode(item)) {
          if (item.spaceBefore)
            lines.push("");
          addCommentBefore(ctx, lines, item.commentBefore, false);
          if (item.comment)
            comment2 = item.comment;
        } else if (identity.isPair(item)) {
          const ik = identity.isNode(item.key) ? item.key : null;
          if (ik) {
            if (ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx, lines, ik.commentBefore, false);
            if (ik.comment)
              reqNewline = true;
          }
          const iv = identity.isNode(item.value) ? item.value : null;
          if (iv) {
            if (iv.comment)
              comment2 = iv.comment;
            if (iv.commentBefore)
              reqNewline = true;
          } else if (item.value == null && ik?.comment) {
            comment2 = ik.comment;
          }
        }
        if (comment2)
          reqNewline = true;
        let str = stringify.stringify(item, itemCtx, () => comment2 = null);
        reqNewline || (reqNewline = lines.length > linesAtValue || str.includes("\n"));
        if (i < items.length - 1) {
          str += ",";
        } else if (ctx.options.trailingComma) {
          if (ctx.options.lineWidth > 0) {
            reqNewline || (reqNewline = lines.reduce((sum, line) => sum + line.length + 2, 2) + (str.length + 2) > ctx.options.lineWidth);
          }
          if (reqNewline) {
            str += ",";
          }
        }
        if (comment2)
          str += stringifyComment.lineComment(str, itemIndent, commentString(comment2));
        lines.push(str);
        linesAtValue = lines.length;
      }
      const { start, end } = flowChars;
      if (lines.length === 0) {
        return start + end;
      } else {
        if (!reqNewline) {
          const len = lines.reduce((sum, line) => sum + line.length + 2, 2);
          reqNewline = ctx.options.lineWidth > 0 && len > ctx.options.lineWidth;
        }
        if (reqNewline) {
          let str = start;
          for (const line of lines)
            str += line ? `
${indentStep}${indent}${line}` : "\n";
          return `${str}
${indent}${end}`;
        } else {
          return `${start}${fcPadding}${lines.join(" ")}${fcPadding}${end}`;
        }
      }
    }
    function addCommentBefore({ indent, options: { commentString } }, lines, comment2, chompKeep) {
      if (comment2 && chompKeep)
        comment2 = comment2.replace(/^\n+/, "");
      if (comment2) {
        const ic = stringifyComment.indentComment(commentString(comment2), indent);
        lines.push(ic.trimStart());
      }
    }
    exports.stringifyCollection = stringifyCollection;
  }
});

// node_modules/yaml/dist/nodes/YAMLMap.js
var require_YAMLMap = __commonJS({
  "node_modules/yaml/dist/nodes/YAMLMap.js"(exports) {
    "use strict";
    var stringifyCollection = require_stringifyCollection();
    var addPairToJSMap = require_addPairToJSMap();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    function findPair(items, key) {
      const k2 = identity.isScalar(key) ? key.value : key;
      for (const it2 of items) {
        if (identity.isPair(it2)) {
          if (it2.key === key || it2.key === k2)
            return it2;
          if (identity.isScalar(it2.key) && it2.key.value === k2)
            return it2;
        }
      }
      return void 0;
    }
    var YAMLMap = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:map";
      }
      constructor(schema) {
        super(identity.MAP, schema);
        this.items = [];
      }
      /**
       * A generic collection parsing method that can be extended
       * to other node classes that inherit from YAMLMap
       */
      static from(schema, obj, ctx) {
        const { keepUndefined, replacer } = ctx;
        const map = new this(schema);
        const add2 = (key, value) => {
          if (typeof replacer === "function")
            value = replacer.call(obj, key, value);
          else if (Array.isArray(replacer) && !replacer.includes(key))
            return;
          if (value !== void 0 || keepUndefined)
            map.items.push(Pair.createPair(key, value, ctx));
        };
        if (obj instanceof Map) {
          for (const [key, value] of obj)
            add2(key, value);
        } else if (obj && typeof obj === "object") {
          for (const key of Object.keys(obj))
            add2(key, obj[key]);
        }
        if (typeof schema.sortMapEntries === "function") {
          map.items.sort(schema.sortMapEntries);
        }
        return map;
      }
      /**
       * Adds a value to the collection.
       *
       * @param overwrite - If not set `true`, using a key that is already in the
       *   collection will throw. Otherwise, overwrites the previous value.
       */
      add(pair, overwrite) {
        let _pair;
        if (identity.isPair(pair))
          _pair = pair;
        else if (!pair || typeof pair !== "object" || !("key" in pair)) {
          _pair = new Pair.Pair(pair, pair?.value);
        } else
          _pair = new Pair.Pair(pair.key, pair.value);
        const prev = findPair(this.items, _pair.key);
        const sortEntries = this.schema?.sortMapEntries;
        if (prev) {
          if (!overwrite)
            throw new Error(`Key ${_pair.key} already set`);
          if (identity.isScalar(prev.value) && Scalar.isScalarValue(_pair.value))
            prev.value.value = _pair.value;
          else
            prev.value = _pair.value;
        } else if (sortEntries) {
          const i = this.items.findIndex((item) => sortEntries(_pair, item) < 0);
          if (i === -1)
            this.items.push(_pair);
          else
            this.items.splice(i, 0, _pair);
        } else {
          this.items.push(_pair);
        }
      }
      delete(key) {
        const it2 = findPair(this.items, key);
        if (!it2)
          return false;
        const del = this.items.splice(this.items.indexOf(it2), 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const it2 = findPair(this.items, key);
        const node = it2?.value;
        return (!keepScalar && identity.isScalar(node) ? node.value : node) ?? void 0;
      }
      has(key) {
        return !!findPair(this.items, key);
      }
      set(key, value) {
        this.add(new Pair.Pair(key, value), true);
      }
      /**
       * @param ctx - Conversion context, originally set in Document#toJS()
       * @param {Class} Type - If set, forces the returned collection type
       * @returns Instance of Type, Map, or Object
       */
      toJSON(_2, ctx, Type) {
        const map = Type ? new Type() : ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        if (ctx?.onCreate)
          ctx.onCreate(map);
        for (const item of this.items)
          addPairToJSMap.addPairToJSMap(ctx, map, item);
        return map;
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        for (const item of this.items) {
          if (!identity.isPair(item))
            throw new Error(`Map items must all be pairs; found ${JSON.stringify(item)} instead`);
        }
        if (!ctx.allNullValues && this.hasAllNullValues(false))
          ctx = Object.assign({}, ctx, { allNullValues: true });
        return stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "",
          flowChars: { start: "{", end: "}" },
          itemIndent: ctx.indent || "",
          onChompKeep,
          onComment
        });
      }
    };
    exports.YAMLMap = YAMLMap;
    exports.findPair = findPair;
  }
});

// node_modules/yaml/dist/schema/common/map.js
var require_map = __commonJS({
  "node_modules/yaml/dist/schema/common/map.js"(exports) {
    "use strict";
    var identity = require_identity();
    var YAMLMap = require_YAMLMap();
    var map = {
      collection: "map",
      default: true,
      nodeClass: YAMLMap.YAMLMap,
      tag: "tag:yaml.org,2002:map",
      resolve(map2, onError) {
        if (!identity.isMap(map2))
          onError("Expected a mapping for this tag");
        return map2;
      },
      createNode: (schema, obj, ctx) => YAMLMap.YAMLMap.from(schema, obj, ctx)
    };
    exports.map = map;
  }
});

// node_modules/yaml/dist/nodes/YAMLSeq.js
var require_YAMLSeq = __commonJS({
  "node_modules/yaml/dist/nodes/YAMLSeq.js"(exports) {
    "use strict";
    var createNode = require_createNode();
    var stringifyCollection = require_stringifyCollection();
    var Collection = require_Collection();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var toJS = require_toJS();
    var YAMLSeq = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:seq";
      }
      constructor(schema) {
        super(identity.SEQ, schema);
        this.items = [];
      }
      add(value) {
        this.items.push(value);
      }
      /**
       * Removes a value from the collection.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       *
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return false;
        const del = this.items.splice(idx, 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return void 0;
        const it2 = this.items[idx];
        return !keepScalar && identity.isScalar(it2) ? it2.value : it2;
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       */
      has(key) {
        const idx = asItemIndex(key);
        return typeof idx === "number" && idx < this.items.length;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       *
       * If `key` does not contain a representation of an integer, this will throw.
       * It may be wrapped in a `Scalar`.
       */
      set(key, value) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          throw new Error(`Expected a valid index, not ${key}.`);
        const prev = this.items[idx];
        if (identity.isScalar(prev) && Scalar.isScalarValue(value))
          prev.value = value;
        else
          this.items[idx] = value;
      }
      toJSON(_2, ctx) {
        const seq = [];
        if (ctx?.onCreate)
          ctx.onCreate(seq);
        let i = 0;
        for (const item of this.items)
          seq.push(toJS.toJS(item, String(i++), ctx));
        return seq;
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        return stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "- ",
          flowChars: { start: "[", end: "]" },
          itemIndent: (ctx.indent || "") + "  ",
          onChompKeep,
          onComment
        });
      }
      static from(schema, obj, ctx) {
        const { replacer } = ctx;
        const seq = new this(schema);
        if (obj && Symbol.iterator in Object(obj)) {
          let i = 0;
          for (let it2 of obj) {
            if (typeof replacer === "function") {
              const key = obj instanceof Set ? it2 : String(i++);
              it2 = replacer.call(obj, key, it2);
            }
            seq.items.push(createNode.createNode(it2, void 0, ctx));
          }
        }
        return seq;
      }
    };
    function asItemIndex(key) {
      let idx = identity.isScalar(key) ? key.value : key;
      if (idx && typeof idx === "string")
        idx = Number(idx);
      return typeof idx === "number" && Number.isInteger(idx) && idx >= 0 ? idx : null;
    }
    exports.YAMLSeq = YAMLSeq;
  }
});

// node_modules/yaml/dist/schema/common/seq.js
var require_seq = __commonJS({
  "node_modules/yaml/dist/schema/common/seq.js"(exports) {
    "use strict";
    var identity = require_identity();
    var YAMLSeq = require_YAMLSeq();
    var seq = {
      collection: "seq",
      default: true,
      nodeClass: YAMLSeq.YAMLSeq,
      tag: "tag:yaml.org,2002:seq",
      resolve(seq2, onError) {
        if (!identity.isSeq(seq2))
          onError("Expected a sequence for this tag");
        return seq2;
      },
      createNode: (schema, obj, ctx) => YAMLSeq.YAMLSeq.from(schema, obj, ctx)
    };
    exports.seq = seq;
  }
});

// node_modules/yaml/dist/schema/common/string.js
var require_string = __commonJS({
  "node_modules/yaml/dist/schema/common/string.js"(exports) {
    "use strict";
    var stringifyString = require_stringifyString();
    var string = {
      identify: (value) => typeof value === "string",
      default: true,
      tag: "tag:yaml.org,2002:str",
      resolve: (str) => str,
      stringify(item, ctx, onComment, onChompKeep) {
        ctx = Object.assign({ actualString: true }, ctx);
        return stringifyString.stringifyString(item, ctx, onComment, onChompKeep);
      }
    };
    exports.string = string;
  }
});

// node_modules/yaml/dist/schema/common/null.js
var require_null = __commonJS({
  "node_modules/yaml/dist/schema/common/null.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var nullTag = {
      identify: (value) => value == null,
      createNode: () => new Scalar.Scalar(null),
      default: true,
      tag: "tag:yaml.org,2002:null",
      test: /^(?:~|[Nn]ull|NULL)?$/,
      resolve: () => new Scalar.Scalar(null),
      stringify: ({ source }, ctx) => typeof source === "string" && nullTag.test.test(source) ? source : ctx.options.nullStr
    };
    exports.nullTag = nullTag;
  }
});

// node_modules/yaml/dist/schema/core/bool.js
var require_bool = __commonJS({
  "node_modules/yaml/dist/schema/core/bool.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var boolTag = {
      identify: (value) => typeof value === "boolean",
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,
      resolve: (str) => new Scalar.Scalar(str[0] === "t" || str[0] === "T"),
      stringify({ source, value }, ctx) {
        if (source && boolTag.test.test(source)) {
          const sv = source[0] === "t" || source[0] === "T";
          if (value === sv)
            return source;
        }
        return value ? ctx.options.trueStr : ctx.options.falseStr;
      }
    };
    exports.boolTag = boolTag;
  }
});

// node_modules/yaml/dist/stringify/stringifyNumber.js
var require_stringifyNumber = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyNumber.js"(exports) {
    "use strict";
    function stringifyNumber({ format: format2, minFractionDigits, tag, value }) {
      if (typeof value === "bigint")
        return String(value);
      const num = typeof value === "number" ? value : Number(value);
      if (!isFinite(num))
        return isNaN(num) ? ".nan" : num < 0 ? "-.inf" : ".inf";
      let n2 = Object.is(value, -0) ? "-0" : JSON.stringify(value);
      if (!format2 && minFractionDigits && (!tag || tag === "tag:yaml.org,2002:float") && /^-?\d/.test(n2) && !n2.includes("e")) {
        let i = n2.indexOf(".");
        if (i < 0) {
          i = n2.length;
          n2 += ".";
        }
        let d = minFractionDigits - (n2.length - i - 1);
        while (d-- > 0)
          n2 += "0";
      }
      return n2;
    }
    exports.stringifyNumber = stringifyNumber;
  }
});

// node_modules/yaml/dist/schema/core/float.js
var require_float = __commonJS({
  "node_modules/yaml/dist/schema/core/float.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,
      resolve: (str) => parseFloat(str),
      stringify(node) {
        const num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,
      resolve(str) {
        const node = new Scalar.Scalar(parseFloat(str));
        const dot = str.indexOf(".");
        if (dot !== -1 && str[str.length - 1] === "0")
          node.minFractionDigits = str.length - dot - 1;
        return node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports.float = float;
    exports.floatExp = floatExp;
    exports.floatNaN = floatNaN;
  }
});

// node_modules/yaml/dist/schema/core/int.js
var require_int = __commonJS({
  "node_modules/yaml/dist/schema/core/int.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    var intResolve = (str, offset, radix, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str.substring(offset), radix);
    function intStringify(node, radix, prefix) {
      const { value } = node;
      if (intIdentify(value) && value >= 0)
        return prefix + value.toString(radix);
      return stringifyNumber.stringifyNumber(node);
    }
    var intOct = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^0o[0-7]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 8, opt),
      stringify: (node) => intStringify(node, 8, "0o")
    };
    var int = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^0x[0-9a-fA-F]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports.int = int;
    exports.intHex = intHex;
    exports.intOct = intOct;
  }
});

// node_modules/yaml/dist/schema/core/schema.js
var require_schema = __commonJS({
  "node_modules/yaml/dist/schema/core/schema.js"(exports) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var bool = require_bool();
    var float = require_float();
    var int = require_int();
    var schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.boolTag,
      int.intOct,
      int.int,
      int.intHex,
      float.floatNaN,
      float.floatExp,
      float.float
    ];
    exports.schema = schema;
  }
});

// node_modules/yaml/dist/schema/json/schema.js
var require_schema2 = __commonJS({
  "node_modules/yaml/dist/schema/json/schema.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var map = require_map();
    var seq = require_seq();
    function intIdentify(value) {
      return typeof value === "bigint" || Number.isInteger(value);
    }
    var stringifyJSON = ({ value }) => JSON.stringify(value);
    var jsonScalars = [
      {
        identify: (value) => typeof value === "string",
        default: true,
        tag: "tag:yaml.org,2002:str",
        resolve: (str) => str,
        stringify: stringifyJSON
      },
      {
        identify: (value) => value == null,
        createNode: () => new Scalar.Scalar(null),
        default: true,
        tag: "tag:yaml.org,2002:null",
        test: /^null$/,
        resolve: () => null,
        stringify: stringifyJSON
      },
      {
        identify: (value) => typeof value === "boolean",
        default: true,
        tag: "tag:yaml.org,2002:bool",
        test: /^true$|^false$/,
        resolve: (str) => str === "true",
        stringify: stringifyJSON
      },
      {
        identify: intIdentify,
        default: true,
        tag: "tag:yaml.org,2002:int",
        test: /^-?(?:0|[1-9][0-9]*)$/,
        resolve: (str, _onError, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str, 10),
        stringify: ({ value }) => intIdentify(value) ? value.toString() : JSON.stringify(value)
      },
      {
        identify: (value) => typeof value === "number",
        default: true,
        tag: "tag:yaml.org,2002:float",
        test: /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,
        resolve: (str) => parseFloat(str),
        stringify: stringifyJSON
      }
    ];
    var jsonError = {
      default: true,
      tag: "",
      test: /^/,
      resolve(str, onError) {
        onError(`Unresolved plain scalar ${JSON.stringify(str)}`);
        return str;
      }
    };
    var schema = [map.map, seq.seq].concat(jsonScalars, jsonError);
    exports.schema = schema;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/binary.js
var require_binary = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/binary.js"(exports) {
    "use strict";
    var node_buffer = __require("buffer");
    var Scalar = require_Scalar();
    var stringifyString = require_stringifyString();
    var binary = {
      identify: (value) => value instanceof Uint8Array,
      // Buffer inherits from Uint8Array
      default: false,
      tag: "tag:yaml.org,2002:binary",
      /**
       * Returns a Buffer in node and an Uint8Array in browsers
       *
       * To use the resulting buffer as an image, you'll want to do something like:
       *
       *   const blob = new Blob([buffer], { type: 'image/jpeg' })
       *   document.querySelector('#photo').src = URL.createObjectURL(blob)
       */
      resolve(src, onError) {
        if (typeof node_buffer.Buffer === "function") {
          return node_buffer.Buffer.from(src, "base64");
        } else if (typeof atob === "function") {
          const str = atob(src.replace(/[\n\r]/g, ""));
          const buffer = new Uint8Array(str.length);
          for (let i = 0; i < str.length; ++i)
            buffer[i] = str.charCodeAt(i);
          return buffer;
        } else {
          onError("This environment does not support reading binary tags; either Buffer or atob is required");
          return src;
        }
      },
      stringify({ comment: comment2, type, value }, ctx, onComment, onChompKeep) {
        if (!value)
          return "";
        const buf = value;
        let str;
        if (typeof node_buffer.Buffer === "function") {
          str = buf instanceof node_buffer.Buffer ? buf.toString("base64") : node_buffer.Buffer.from(buf.buffer).toString("base64");
        } else if (typeof btoa === "function") {
          let s = "";
          for (let i = 0; i < buf.length; ++i)
            s += String.fromCharCode(buf[i]);
          str = btoa(s);
        } else {
          throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");
        }
        type ?? (type = Scalar.Scalar.BLOCK_LITERAL);
        if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
          const lineWidth2 = Math.max(ctx.options.lineWidth - ctx.indent.length, ctx.options.minContentWidth);
          const n2 = Math.ceil(str.length / lineWidth2);
          const lines = new Array(n2);
          for (let i = 0, o = 0; i < n2; ++i, o += lineWidth2) {
            lines[i] = str.substr(o, lineWidth2);
          }
          str = lines.join(type === Scalar.Scalar.BLOCK_LITERAL ? "\n" : " ");
        }
        return stringifyString.stringifyString({ comment: comment2, type, value: str }, ctx, onComment, onChompKeep);
      }
    };
    exports.binary = binary;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/pairs.js
var require_pairs = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/pairs.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLSeq = require_YAMLSeq();
    function resolvePairs(seq, onError) {
      if (identity.isSeq(seq)) {
        for (let i = 0; i < seq.items.length; ++i) {
          let item = seq.items[i];
          if (identity.isPair(item))
            continue;
          else if (identity.isMap(item)) {
            if (item.items.length > 1)
              onError("Each pair must have its own sequence indicator");
            const pair = item.items[0] || new Pair.Pair(new Scalar.Scalar(null));
            if (item.commentBefore)
              pair.key.commentBefore = pair.key.commentBefore ? `${item.commentBefore}
${pair.key.commentBefore}` : item.commentBefore;
            if (item.comment) {
              const cn = pair.value ?? pair.key;
              cn.comment = cn.comment ? `${item.comment}
${cn.comment}` : item.comment;
            }
            item = pair;
          }
          seq.items[i] = identity.isPair(item) ? item : new Pair.Pair(item);
        }
      } else
        onError("Expected a sequence for this tag");
      return seq;
    }
    function createPairs(schema, iterable, ctx) {
      const { replacer } = ctx;
      const pairs2 = new YAMLSeq.YAMLSeq(schema);
      pairs2.tag = "tag:yaml.org,2002:pairs";
      let i = 0;
      if (iterable && Symbol.iterator in Object(iterable))
        for (let it2 of iterable) {
          if (typeof replacer === "function")
            it2 = replacer.call(iterable, String(i++), it2);
          let key, value;
          if (Array.isArray(it2)) {
            if (it2.length === 2) {
              key = it2[0];
              value = it2[1];
            } else
              throw new TypeError(`Expected [key, value] tuple: ${it2}`);
          } else if (it2 && it2 instanceof Object) {
            const keys = Object.keys(it2);
            if (keys.length === 1) {
              key = keys[0];
              value = it2[key];
            } else {
              throw new TypeError(`Expected tuple with one key, not ${keys.length} keys`);
            }
          } else {
            key = it2;
          }
          pairs2.items.push(Pair.createPair(key, value, ctx));
        }
      return pairs2;
    }
    var pairs = {
      collection: "seq",
      default: false,
      tag: "tag:yaml.org,2002:pairs",
      resolve: resolvePairs,
      createNode: createPairs
    };
    exports.createPairs = createPairs;
    exports.pairs = pairs;
    exports.resolvePairs = resolvePairs;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/omap.js
var require_omap = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/omap.js"(exports) {
    "use strict";
    var identity = require_identity();
    var toJS = require_toJS();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var pairs = require_pairs();
    var YAMLOMap = class _YAMLOMap extends YAMLSeq.YAMLSeq {
      constructor() {
        super();
        this.add = YAMLMap.YAMLMap.prototype.add.bind(this);
        this.delete = YAMLMap.YAMLMap.prototype.delete.bind(this);
        this.get = YAMLMap.YAMLMap.prototype.get.bind(this);
        this.has = YAMLMap.YAMLMap.prototype.has.bind(this);
        this.set = YAMLMap.YAMLMap.prototype.set.bind(this);
        this.tag = _YAMLOMap.tag;
      }
      /**
       * If `ctx` is given, the return type is actually `Map<unknown, unknown>`,
       * but TypeScript won't allow widening the signature of a child method.
       */
      toJSON(_2, ctx) {
        if (!ctx)
          return super.toJSON(_2);
        const map = /* @__PURE__ */ new Map();
        if (ctx?.onCreate)
          ctx.onCreate(map);
        for (const pair of this.items) {
          let key, value;
          if (identity.isPair(pair)) {
            key = toJS.toJS(pair.key, "", ctx);
            value = toJS.toJS(pair.value, key, ctx);
          } else {
            key = toJS.toJS(pair, "", ctx);
          }
          if (map.has(key))
            throw new Error("Ordered maps must not include duplicate keys");
          map.set(key, value);
        }
        return map;
      }
      static from(schema, iterable, ctx) {
        const pairs$1 = pairs.createPairs(schema, iterable, ctx);
        const omap2 = new this();
        omap2.items = pairs$1.items;
        return omap2;
      }
    };
    YAMLOMap.tag = "tag:yaml.org,2002:omap";
    var omap = {
      collection: "seq",
      identify: (value) => value instanceof Map,
      nodeClass: YAMLOMap,
      default: false,
      tag: "tag:yaml.org,2002:omap",
      resolve(seq, onError) {
        const pairs$1 = pairs.resolvePairs(seq, onError);
        const seenKeys = [];
        for (const { key } of pairs$1.items) {
          if (identity.isScalar(key)) {
            if (seenKeys.includes(key.value)) {
              onError(`Ordered maps must not include duplicate keys: ${key.value}`);
            } else {
              seenKeys.push(key.value);
            }
          }
        }
        return Object.assign(new YAMLOMap(), pairs$1);
      },
      createNode: (schema, iterable, ctx) => YAMLOMap.from(schema, iterable, ctx)
    };
    exports.YAMLOMap = YAMLOMap;
    exports.omap = omap;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/bool.js
var require_bool2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/bool.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    function boolStringify({ value, source }, ctx) {
      const boolObj = value ? trueTag : falseTag;
      if (source && boolObj.test.test(source))
        return source;
      return value ? ctx.options.trueStr : ctx.options.falseStr;
    }
    var trueTag = {
      identify: (value) => value === true,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,
      resolve: () => new Scalar.Scalar(true),
      stringify: boolStringify
    };
    var falseTag = {
      identify: (value) => value === false,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,
      resolve: () => new Scalar.Scalar(false),
      stringify: boolStringify
    };
    exports.falseTag = falseTag;
    exports.trueTag = trueTag;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/float.js
var require_float2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/float.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,
      resolve: (str) => parseFloat(str.replace(/_/g, "")),
      stringify(node) {
        const num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,
      resolve(str) {
        const node = new Scalar.Scalar(parseFloat(str.replace(/_/g, "")));
        const dot = str.indexOf(".");
        if (dot !== -1) {
          const f = str.substring(dot + 1).replace(/_/g, "");
          if (f[f.length - 1] === "0")
            node.minFractionDigits = f.length;
        }
        return node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports.float = float;
    exports.floatExp = floatExp;
    exports.floatNaN = floatNaN;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/int.js
var require_int2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/int.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    function intResolve(str, offset, radix, { intAsBigInt }) {
      const sign = str[0];
      if (sign === "-" || sign === "+")
        offset += 1;
      str = str.substring(offset).replace(/_/g, "");
      if (intAsBigInt) {
        switch (radix) {
          case 2:
            str = `0b${str}`;
            break;
          case 8:
            str = `0o${str}`;
            break;
          case 16:
            str = `0x${str}`;
            break;
        }
        const n3 = BigInt(str);
        return sign === "-" ? BigInt(-1) * n3 : n3;
      }
      const n2 = parseInt(str, radix);
      return sign === "-" ? -1 * n2 : n2;
    }
    function intStringify(node, radix, prefix) {
      const { value } = node;
      if (intIdentify(value)) {
        const str = value.toString(radix);
        return value < 0 ? "-" + prefix + str.substr(1) : prefix + str;
      }
      return stringifyNumber.stringifyNumber(node);
    }
    var intBin = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "BIN",
      test: /^[-+]?0b[0-1_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 2, opt),
      stringify: (node) => intStringify(node, 2, "0b")
    };
    var intOct = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^[-+]?0[0-7_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 1, 8, opt),
      stringify: (node) => intStringify(node, 8, "0")
    };
    var int = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9][0-9_]*$/,
      resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^[-+]?0x[0-9a-fA-F_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports.int = int;
    exports.intBin = intBin;
    exports.intHex = intHex;
    exports.intOct = intOct;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/set.js
var require_set = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/set.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSet = class _YAMLSet extends YAMLMap.YAMLMap {
      constructor(schema) {
        super(schema);
        this.tag = _YAMLSet.tag;
      }
      add(key) {
        let pair;
        if (identity.isPair(key))
          pair = key;
        else if (key && typeof key === "object" && "key" in key && "value" in key && key.value === null)
          pair = new Pair.Pair(key.key, null);
        else
          pair = new Pair.Pair(key, null);
        const prev = YAMLMap.findPair(this.items, pair.key);
        if (!prev)
          this.items.push(pair);
      }
      /**
       * If `keepPair` is `true`, returns the Pair matching `key`.
       * Otherwise, returns the value of that Pair's key.
       */
      get(key, keepPair) {
        const pair = YAMLMap.findPair(this.items, key);
        return !keepPair && identity.isPair(pair) ? identity.isScalar(pair.key) ? pair.key.value : pair.key : pair;
      }
      set(key, value) {
        if (typeof value !== "boolean")
          throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof value}`);
        const prev = YAMLMap.findPair(this.items, key);
        if (prev && !value) {
          this.items.splice(this.items.indexOf(prev), 1);
        } else if (!prev && value) {
          this.items.push(new Pair.Pair(key));
        }
      }
      toJSON(_2, ctx) {
        return super.toJSON(_2, ctx, Set);
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        if (this.hasAllNullValues(true))
          return super.toString(Object.assign({}, ctx, { allNullValues: true }), onComment, onChompKeep);
        else
          throw new Error("Set items must all have null values");
      }
      static from(schema, iterable, ctx) {
        const { replacer } = ctx;
        const set3 = new this(schema);
        if (iterable && Symbol.iterator in Object(iterable))
          for (let value of iterable) {
            if (typeof replacer === "function")
              value = replacer.call(iterable, value, value);
            set3.items.push(Pair.createPair(value, null, ctx));
          }
        return set3;
      }
    };
    YAMLSet.tag = "tag:yaml.org,2002:set";
    var set2 = {
      collection: "map",
      identify: (value) => value instanceof Set,
      nodeClass: YAMLSet,
      default: false,
      tag: "tag:yaml.org,2002:set",
      createNode: (schema, iterable, ctx) => YAMLSet.from(schema, iterable, ctx),
      resolve(map, onError) {
        if (identity.isMap(map)) {
          if (map.hasAllNullValues(true))
            return Object.assign(new YAMLSet(), map);
          else
            onError("Set items must all have null values");
        } else
          onError("Expected a mapping for this tag");
        return map;
      }
    };
    exports.YAMLSet = YAMLSet;
    exports.set = set2;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/timestamp.js
var require_timestamp = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/timestamp.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    function parseSexagesimal(str, asBigInt) {
      const sign = str[0];
      const parts = sign === "-" || sign === "+" ? str.substring(1) : str;
      const num = (n2) => asBigInt ? BigInt(n2) : Number(n2);
      const res = parts.replace(/_/g, "").split(":").reduce((res2, p) => res2 * num(60) + num(p), num(0));
      return sign === "-" ? num(-1) * res : res;
    }
    function stringifySexagesimal(node) {
      let { value } = node;
      let num = (n2) => n2;
      if (typeof value === "bigint")
        num = (n2) => BigInt(n2);
      else if (isNaN(value) || !isFinite(value))
        return stringifyNumber.stringifyNumber(node);
      let sign = "";
      if (value < 0) {
        sign = "-";
        value *= num(-1);
      }
      const _60 = num(60);
      const parts = [value % _60];
      if (value < 60) {
        parts.unshift(0);
      } else {
        value = (value - parts[0]) / _60;
        parts.unshift(value % _60);
        if (value >= 60) {
          value = (value - parts[0]) / _60;
          parts.unshift(value);
        }
      }
      return sign + parts.map((n2) => String(n2).padStart(2, "0")).join(":").replace(/000000\d*$/, "");
    }
    var intTime = {
      identify: (value) => typeof value === "bigint" || Number.isInteger(value),
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,
      resolve: (str, _onError, { intAsBigInt }) => parseSexagesimal(str, intAsBigInt),
      stringify: stringifySexagesimal
    };
    var floatTime = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,
      resolve: (str) => parseSexagesimal(str, false),
      stringify: stringifySexagesimal
    };
    var timestamp = {
      identify: (value) => value instanceof Date,
      default: true,
      tag: "tag:yaml.org,2002:timestamp",
      // If the time zone is omitted, the timestamp is assumed to be specified in UTC. The time part
      // may be omitted altogether, resulting in a date format. In such a case, the time part is
      // assumed to be 00:00:00Z (start of day, UTC).
      test: RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),
      resolve(str) {
        const match2 = str.match(timestamp.test);
        if (!match2)
          throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");
        const [, year, month, day, hour, minute, second] = match2.map(Number);
        const millisec = match2[7] ? Number((match2[7] + "00").substr(1, 3)) : 0;
        let date = Date.UTC(year, month - 1, day, hour || 0, minute || 0, second || 0, millisec);
        const tz = match2[8];
        if (tz && tz !== "Z") {
          let d = parseSexagesimal(tz, false);
          if (Math.abs(d) < 30)
            d *= 60;
          date -= 6e4 * d;
        }
        return new Date(date);
      },
      stringify: ({ value }) => value?.toISOString().replace(/(T00:00:00)?\.000Z$/, "") ?? ""
    };
    exports.floatTime = floatTime;
    exports.intTime = intTime;
    exports.timestamp = timestamp;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/schema.js
var require_schema3 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/schema.js"(exports) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var binary = require_binary();
    var bool = require_bool2();
    var float = require_float2();
    var int = require_int2();
    var merge = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var set2 = require_set();
    var timestamp = require_timestamp();
    var schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.trueTag,
      bool.falseTag,
      int.intBin,
      int.intOct,
      int.int,
      int.intHex,
      float.floatNaN,
      float.floatExp,
      float.float,
      binary.binary,
      merge.merge,
      omap.omap,
      pairs.pairs,
      set2.set,
      timestamp.intTime,
      timestamp.floatTime,
      timestamp.timestamp
    ];
    exports.schema = schema;
  }
});

// node_modules/yaml/dist/schema/tags.js
var require_tags = __commonJS({
  "node_modules/yaml/dist/schema/tags.js"(exports) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var bool = require_bool();
    var float = require_float();
    var int = require_int();
    var schema = require_schema();
    var schema$1 = require_schema2();
    var binary = require_binary();
    var merge = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var schema$2 = require_schema3();
    var set2 = require_set();
    var timestamp = require_timestamp();
    var schemas = /* @__PURE__ */ new Map([
      ["core", schema.schema],
      ["failsafe", [map.map, seq.seq, string.string]],
      ["json", schema$1.schema],
      ["yaml11", schema$2.schema],
      ["yaml-1.1", schema$2.schema]
    ]);
    var tagsByName = {
      binary: binary.binary,
      bool: bool.boolTag,
      float: float.float,
      floatExp: float.floatExp,
      floatNaN: float.floatNaN,
      floatTime: timestamp.floatTime,
      int: int.int,
      intHex: int.intHex,
      intOct: int.intOct,
      intTime: timestamp.intTime,
      map: map.map,
      merge: merge.merge,
      null: _null.nullTag,
      omap: omap.omap,
      pairs: pairs.pairs,
      seq: seq.seq,
      set: set2.set,
      timestamp: timestamp.timestamp
    };
    var coreKnownTags = {
      "tag:yaml.org,2002:binary": binary.binary,
      "tag:yaml.org,2002:merge": merge.merge,
      "tag:yaml.org,2002:omap": omap.omap,
      "tag:yaml.org,2002:pairs": pairs.pairs,
      "tag:yaml.org,2002:set": set2.set,
      "tag:yaml.org,2002:timestamp": timestamp.timestamp
    };
    function getTags(customTags, schemaName, addMergeTag) {
      const schemaTags = schemas.get(schemaName);
      if (schemaTags && !customTags) {
        return addMergeTag && !schemaTags.includes(merge.merge) ? schemaTags.concat(merge.merge) : schemaTags.slice();
      }
      let tags = schemaTags;
      if (!tags) {
        if (Array.isArray(customTags))
          tags = [];
        else {
          const keys = Array.from(schemas.keys()).filter((key) => key !== "yaml11").map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown schema "${schemaName}"; use one of ${keys} or define customTags array`);
        }
      }
      if (Array.isArray(customTags)) {
        for (const tag of customTags)
          tags = tags.concat(tag);
      } else if (typeof customTags === "function") {
        tags = customTags(tags.slice());
      }
      if (addMergeTag)
        tags = tags.concat(merge.merge);
      return tags.reduce((tags2, tag) => {
        const tagObj = typeof tag === "string" ? tagsByName[tag] : tag;
        if (!tagObj) {
          const tagName = JSON.stringify(tag);
          const keys = Object.keys(tagsByName).map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown custom tag ${tagName}; use one of ${keys}`);
        }
        if (!tags2.includes(tagObj))
          tags2.push(tagObj);
        return tags2;
      }, []);
    }
    exports.coreKnownTags = coreKnownTags;
    exports.getTags = getTags;
  }
});

// node_modules/yaml/dist/schema/Schema.js
var require_Schema = __commonJS({
  "node_modules/yaml/dist/schema/Schema.js"(exports) {
    "use strict";
    var identity = require_identity();
    var map = require_map();
    var seq = require_seq();
    var string = require_string();
    var tags = require_tags();
    var sortMapEntriesByKey = (a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
    var Schema = class _Schema {
      constructor({ compat, customTags, merge, resolveKnownTags, schema, sortMapEntries, toStringDefaults }) {
        this.compat = Array.isArray(compat) ? tags.getTags(compat, "compat") : compat ? tags.getTags(null, compat) : null;
        this.name = typeof schema === "string" && schema || "core";
        this.knownTags = resolveKnownTags ? tags.coreKnownTags : {};
        this.tags = tags.getTags(customTags, this.name, merge);
        this.toStringOptions = toStringDefaults ?? null;
        Object.defineProperty(this, identity.MAP, { value: map.map });
        Object.defineProperty(this, identity.SCALAR, { value: string.string });
        Object.defineProperty(this, identity.SEQ, { value: seq.seq });
        this.sortMapEntries = typeof sortMapEntries === "function" ? sortMapEntries : sortMapEntries === true ? sortMapEntriesByKey : null;
      }
      clone() {
        const copy = Object.create(_Schema.prototype, Object.getOwnPropertyDescriptors(this));
        copy.tags = this.tags.slice();
        return copy;
      }
    };
    exports.Schema = Schema;
  }
});

// node_modules/yaml/dist/stringify/stringifyDocument.js
var require_stringifyDocument = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyDocument.js"(exports) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyDocument(doc, options) {
      const lines = [];
      let hasDirectives = options.directives === true;
      if (options.directives !== false && doc.directives) {
        const dir = doc.directives.toString(doc);
        if (dir) {
          lines.push(dir);
          hasDirectives = true;
        } else if (doc.directives.docStart)
          hasDirectives = true;
      }
      if (hasDirectives)
        lines.push("---");
      const ctx = stringify.createStringifyContext(doc, options);
      const { commentString } = ctx.options;
      if (doc.commentBefore) {
        if (lines.length !== 1)
          lines.unshift("");
        const cs = commentString(doc.commentBefore);
        lines.unshift(stringifyComment.indentComment(cs, ""));
      }
      let chompKeep = false;
      let contentComment = null;
      if (doc.contents) {
        if (identity.isNode(doc.contents)) {
          if (doc.contents.spaceBefore && hasDirectives)
            lines.push("");
          if (doc.contents.commentBefore) {
            const cs = commentString(doc.contents.commentBefore);
            lines.push(stringifyComment.indentComment(cs, ""));
          }
          ctx.forceBlockIndent = !!doc.comment;
          contentComment = doc.contents.comment;
        }
        const onChompKeep = contentComment ? void 0 : () => chompKeep = true;
        let body = stringify.stringify(doc.contents, ctx, () => contentComment = null, onChompKeep);
        if (contentComment)
          body += stringifyComment.lineComment(body, "", commentString(contentComment));
        if ((body[0] === "|" || body[0] === ">") && lines[lines.length - 1] === "---") {
          lines[lines.length - 1] = `--- ${body}`;
        } else
          lines.push(body);
      } else {
        lines.push(stringify.stringify(doc.contents, ctx));
      }
      if (doc.directives?.docEnd) {
        if (doc.comment) {
          const cs = commentString(doc.comment);
          if (cs.includes("\n")) {
            lines.push("...");
            lines.push(stringifyComment.indentComment(cs, ""));
          } else {
            lines.push(`... ${cs}`);
          }
        } else {
          lines.push("...");
        }
      } else {
        let dc = doc.comment;
        if (dc && chompKeep)
          dc = dc.replace(/^\n+/, "");
        if (dc) {
          if ((!chompKeep || contentComment) && lines[lines.length - 1] !== "")
            lines.push("");
          lines.push(stringifyComment.indentComment(commentString(dc), ""));
        }
      }
      return lines.join("\n") + "\n";
    }
    exports.stringifyDocument = stringifyDocument;
  }
});

// node_modules/yaml/dist/doc/Document.js
var require_Document = __commonJS({
  "node_modules/yaml/dist/doc/Document.js"(exports) {
    "use strict";
    var Alias = require_Alias();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var toJS = require_toJS();
    var Schema = require_Schema();
    var stringifyDocument = require_stringifyDocument();
    var anchors = require_anchors();
    var applyReviver = require_applyReviver();
    var createNode = require_createNode();
    var directives = require_directives();
    var Document = class _Document {
      constructor(value, replacer, options) {
        this.commentBefore = null;
        this.comment = null;
        this.errors = [];
        this.warnings = [];
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.DOC });
        let _replacer = null;
        if (typeof replacer === "function" || Array.isArray(replacer)) {
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const opt = Object.assign({
          intAsBigInt: false,
          keepSourceTokens: false,
          logLevel: "warn",
          prettyErrors: true,
          strict: true,
          stringKeys: false,
          uniqueKeys: true,
          version: "1.2"
        }, options);
        this.options = opt;
        let { version } = opt;
        if (options?._directives) {
          this.directives = options._directives.atDocument();
          if (this.directives.yaml.explicit)
            version = this.directives.yaml.version;
        } else
          this.directives = new directives.Directives({ version });
        this.setSchema(version, options);
        this.contents = value === void 0 ? null : this.createNode(value, _replacer, options);
      }
      /**
       * Create a deep copy of this Document and its contents.
       *
       * Custom Node values that inherit from `Object` still refer to their original instances.
       */
      clone() {
        const copy = Object.create(_Document.prototype, {
          [identity.NODE_TYPE]: { value: identity.DOC }
        });
        copy.commentBefore = this.commentBefore;
        copy.comment = this.comment;
        copy.errors = this.errors.slice();
        copy.warnings = this.warnings.slice();
        copy.options = Object.assign({}, this.options);
        if (this.directives)
          copy.directives = this.directives.clone();
        copy.schema = this.schema.clone();
        copy.contents = identity.isNode(this.contents) ? this.contents.clone(copy.schema) : this.contents;
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** Adds a value to the document. */
      add(value) {
        if (assertCollection(this.contents))
          this.contents.add(value);
      }
      /** Adds a value to the document. */
      addIn(path5, value) {
        if (assertCollection(this.contents))
          this.contents.addIn(path5, value);
      }
      /**
       * Create a new `Alias` node, ensuring that the target `node` has the required anchor.
       *
       * If `node` already has an anchor, `name` is ignored.
       * Otherwise, the `node.anchor` value will be set to `name`,
       * or if an anchor with that name is already present in the document,
       * `name` will be used as a prefix for a new unique anchor.
       * If `name` is undefined, the generated anchor will use 'a' as a prefix.
       */
      createAlias(node, name) {
        if (!node.anchor) {
          const prev = anchors.anchorNames(this);
          node.anchor = // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          !name || prev.has(name) ? anchors.findNewAnchor(name || "a", prev) : name;
        }
        return new Alias.Alias(node.anchor);
      }
      createNode(value, replacer, options) {
        let _replacer = void 0;
        if (typeof replacer === "function") {
          value = replacer.call({ "": value }, "", value);
          _replacer = replacer;
        } else if (Array.isArray(replacer)) {
          const keyToStr = (v) => typeof v === "number" || v instanceof String || v instanceof Number;
          const asStr = replacer.filter(keyToStr).map(String);
          if (asStr.length > 0)
            replacer = replacer.concat(asStr);
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const { aliasDuplicateObjects, anchorPrefix, flow, keepUndefined, onTagObj, tag } = options ?? {};
        const { onAnchor, setAnchors, sourceObjects } = anchors.createNodeAnchors(
          this,
          // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          anchorPrefix || "a"
        );
        const ctx = {
          aliasDuplicateObjects: aliasDuplicateObjects ?? true,
          keepUndefined: keepUndefined ?? false,
          onAnchor,
          onTagObj,
          replacer: _replacer,
          schema: this.schema,
          sourceObjects
        };
        const node = createNode.createNode(value, tag, ctx);
        if (flow && identity.isCollection(node))
          node.flow = true;
        setAnchors();
        return node;
      }
      /**
       * Convert a key and a value into a `Pair` using the current schema,
       * recursively wrapping all values as `Scalar` or `Collection` nodes.
       */
      createPair(key, value, options = {}) {
        const k2 = this.createNode(key, null, options);
        const v = this.createNode(value, null, options);
        return new Pair.Pair(k2, v);
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        return assertCollection(this.contents) ? this.contents.delete(key) : false;
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path5) {
        if (Collection.isEmptyPath(path5)) {
          if (this.contents == null)
            return false;
          this.contents = null;
          return true;
        }
        return assertCollection(this.contents) ? this.contents.deleteIn(path5) : false;
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      get(key, keepScalar) {
        return identity.isCollection(this.contents) ? this.contents.get(key, keepScalar) : void 0;
      }
      /**
       * Returns item at `path`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path5, keepScalar) {
        if (Collection.isEmptyPath(path5))
          return !keepScalar && identity.isScalar(this.contents) ? this.contents.value : this.contents;
        return identity.isCollection(this.contents) ? this.contents.getIn(path5, keepScalar) : void 0;
      }
      /**
       * Checks if the document includes a value with the key `key`.
       */
      has(key) {
        return identity.isCollection(this.contents) ? this.contents.has(key) : false;
      }
      /**
       * Checks if the document includes a value at `path`.
       */
      hasIn(path5) {
        if (Collection.isEmptyPath(path5))
          return this.contents !== void 0;
        return identity.isCollection(this.contents) ? this.contents.hasIn(path5) : false;
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      set(key, value) {
        if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, [key], value);
        } else if (assertCollection(this.contents)) {
          this.contents.set(key, value);
        }
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path5, value) {
        if (Collection.isEmptyPath(path5)) {
          this.contents = value;
        } else if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, Array.from(path5), value);
        } else if (assertCollection(this.contents)) {
          this.contents.setIn(path5, value);
        }
      }
      /**
       * Change the YAML version and schema used by the document.
       * A `null` version disables support for directives, explicit tags, anchors, and aliases.
       * It also requires the `schema` option to be given as a `Schema` instance value.
       *
       * Overrides all previously set schema options.
       */
      setSchema(version, options = {}) {
        if (typeof version === "number")
          version = String(version);
        let opt;
        switch (version) {
          case "1.1":
            if (this.directives)
              this.directives.yaml.version = "1.1";
            else
              this.directives = new directives.Directives({ version: "1.1" });
            opt = { resolveKnownTags: false, schema: "yaml-1.1" };
            break;
          case "1.2":
          case "next":
            if (this.directives)
              this.directives.yaml.version = version;
            else
              this.directives = new directives.Directives({ version });
            opt = { resolveKnownTags: true, schema: "core" };
            break;
          case null:
            if (this.directives)
              delete this.directives;
            opt = null;
            break;
          default: {
            const sv = JSON.stringify(version);
            throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${sv}`);
          }
        }
        if (options.schema instanceof Object)
          this.schema = options.schema;
        else if (opt)
          this.schema = new Schema.Schema(Object.assign(opt, options));
        else
          throw new Error(`With a null YAML version, the { schema: Schema } option is required`);
      }
      // json & jsonArg are only used from toJSON()
      toJS({ json, jsonArg, mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        const ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc: this,
          keep: !json,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this.contents, jsonArg ?? "", ctx);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
      /**
       * A JSON representation of the document `contents`.
       *
       * @param jsonArg Used by `JSON.stringify` to indicate the array index or
       *   property name.
       */
      toJSON(jsonArg, onAnchor) {
        return this.toJS({ json: true, jsonArg, mapAsMap: false, onAnchor });
      }
      /** A YAML representation of the document. */
      toString(options = {}) {
        if (this.errors.length > 0)
          throw new Error("Document with errors cannot be stringified");
        if ("indent" in options && (!Number.isInteger(options.indent) || Number(options.indent) <= 0)) {
          const s = JSON.stringify(options.indent);
          throw new Error(`"indent" option must be a positive integer, not ${s}`);
        }
        return stringifyDocument.stringifyDocument(this, options);
      }
    };
    function assertCollection(contents) {
      if (identity.isCollection(contents))
        return true;
      throw new Error("Expected a YAML collection as document contents");
    }
    exports.Document = Document;
  }
});

// node_modules/yaml/dist/errors.js
var require_errors = __commonJS({
  "node_modules/yaml/dist/errors.js"(exports) {
    "use strict";
    var YAMLError = class extends Error {
      constructor(name, pos, code2, message) {
        super();
        this.name = name;
        this.code = code2;
        this.message = message;
        this.pos = pos;
      }
    };
    var YAMLParseError = class extends YAMLError {
      constructor(pos, code2, message) {
        super("YAMLParseError", pos, code2, message);
      }
    };
    var YAMLWarning = class extends YAMLError {
      constructor(pos, code2, message) {
        super("YAMLWarning", pos, code2, message);
      }
    };
    var prettifyError = (src, lc) => (error) => {
      if (error.pos[0] === -1)
        return;
      error.linePos = error.pos.map((pos) => lc.linePos(pos));
      const { line, col } = error.linePos[0];
      error.message += ` at line ${line}, column ${col}`;
      let ci = col - 1;
      let lineStr = src.substring(lc.lineStarts[line - 1], lc.lineStarts[line]).replace(/[\n\r]+$/, "");
      if (ci >= 60 && lineStr.length > 80) {
        const trimStart = Math.min(ci - 39, lineStr.length - 79);
        lineStr = "\u2026" + lineStr.substring(trimStart);
        ci -= trimStart - 1;
      }
      if (lineStr.length > 80)
        lineStr = lineStr.substring(0, 79) + "\u2026";
      if (line > 1 && /^ *$/.test(lineStr.substring(0, ci))) {
        let prev = src.substring(lc.lineStarts[line - 2], lc.lineStarts[line - 1]);
        if (prev.length > 80)
          prev = prev.substring(0, 79) + "\u2026\n";
        lineStr = prev + lineStr;
      }
      if (/[^ ]/.test(lineStr)) {
        let count = 1;
        const end = error.linePos[1];
        if (end?.line === line && end.col > col) {
          count = Math.max(1, Math.min(end.col - col, 80 - ci));
        }
        const pointer = " ".repeat(ci) + "^".repeat(count);
        error.message += `:

${lineStr}
${pointer}
`;
      }
    };
    exports.YAMLError = YAMLError;
    exports.YAMLParseError = YAMLParseError;
    exports.YAMLWarning = YAMLWarning;
    exports.prettifyError = prettifyError;
  }
});

// node_modules/yaml/dist/compose/resolve-props.js
var require_resolve_props = __commonJS({
  "node_modules/yaml/dist/compose/resolve-props.js"(exports) {
    "use strict";
    function resolveProps(tokens, { flow, indicator, next, offset, onError, parentIndent, startOnNewline }) {
      let spaceBefore = false;
      let atNewline = startOnNewline;
      let hasSpace = startOnNewline;
      let comment2 = "";
      let commentSep = "";
      let hasNewline = false;
      let reqSpace = false;
      let tab = null;
      let anchor = null;
      let tag = null;
      let newlineAfterProp = null;
      let comma = null;
      let found = null;
      let start = null;
      for (const token of tokens) {
        if (reqSpace) {
          if (token.type !== "space" && token.type !== "newline" && token.type !== "comma")
            onError(token.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
          reqSpace = false;
        }
        if (tab) {
          if (atNewline && token.type !== "comment" && token.type !== "newline") {
            onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
          }
          tab = null;
        }
        switch (token.type) {
          case "space":
            if (!flow && (indicator !== "doc-start" || next?.type !== "flow-collection") && token.source.includes("	")) {
              tab = token;
            }
            hasSpace = true;
            break;
          case "comment": {
            if (!hasSpace)
              onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
            const cb = token.source.substring(1) || " ";
            if (!comment2)
              comment2 = cb;
            else
              comment2 += commentSep + cb;
            commentSep = "";
            atNewline = false;
            break;
          }
          case "newline":
            if (atNewline) {
              if (comment2)
                comment2 += token.source;
              else if (!found || indicator !== "seq-item-ind")
                spaceBefore = true;
            } else
              commentSep += token.source;
            atNewline = true;
            hasNewline = true;
            if (anchor || tag)
              newlineAfterProp = token;
            hasSpace = true;
            break;
          case "anchor":
            if (anchor)
              onError(token, "MULTIPLE_ANCHORS", "A node can have at most one anchor");
            if (token.source.endsWith(":"))
              onError(token.offset + token.source.length - 1, "BAD_ALIAS", "Anchor ending in : is ambiguous", true);
            anchor = token;
            start ?? (start = token.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          case "tag": {
            if (tag)
              onError(token, "MULTIPLE_TAGS", "A node can have at most one tag");
            tag = token;
            start ?? (start = token.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          }
          case indicator:
            if (anchor || tag)
              onError(token, "BAD_PROP_ORDER", `Anchors and tags must be after the ${token.source} indicator`);
            if (found)
              onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.source} in ${flow ?? "collection"}`);
            found = token;
            atNewline = indicator === "seq-item-ind" || indicator === "explicit-key-ind";
            hasSpace = false;
            break;
          case "comma":
            if (flow) {
              if (comma)
                onError(token, "UNEXPECTED_TOKEN", `Unexpected , in ${flow}`);
              comma = token;
              atNewline = false;
              hasSpace = false;
              break;
            }
          // else fallthrough
          default:
            onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.type} token`);
            atNewline = false;
            hasSpace = false;
        }
      }
      const last = tokens[tokens.length - 1];
      const end = last ? last.offset + last.source.length : offset;
      if (reqSpace && next && next.type !== "space" && next.type !== "newline" && next.type !== "comma" && (next.type !== "scalar" || next.source !== "")) {
        onError(next.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
      }
      if (tab && (atNewline && tab.indent <= parentIndent || next?.type === "block-map" || next?.type === "block-seq"))
        onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
      return {
        comma,
        found,
        spaceBefore,
        comment: comment2,
        hasNewline,
        anchor,
        tag,
        newlineAfterProp,
        end,
        start: start ?? end
      };
    }
    exports.resolveProps = resolveProps;
  }
});

// node_modules/yaml/dist/compose/util-contains-newline.js
var require_util_contains_newline = __commonJS({
  "node_modules/yaml/dist/compose/util-contains-newline.js"(exports) {
    "use strict";
    function containsNewline(key) {
      if (!key)
        return null;
      switch (key.type) {
        case "alias":
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          if (key.source.includes("\n"))
            return true;
          if (key.end) {
            for (const st2 of key.end)
              if (st2.type === "newline")
                return true;
          }
          return false;
        case "flow-collection":
          for (const it2 of key.items) {
            for (const st2 of it2.start)
              if (st2.type === "newline")
                return true;
            if (it2.sep) {
              for (const st2 of it2.sep)
                if (st2.type === "newline")
                  return true;
            }
            if (containsNewline(it2.key) || containsNewline(it2.value))
              return true;
          }
          return false;
        default:
          return true;
      }
    }
    exports.containsNewline = containsNewline;
  }
});

// node_modules/yaml/dist/compose/util-flow-indent-check.js
var require_util_flow_indent_check = __commonJS({
  "node_modules/yaml/dist/compose/util-flow-indent-check.js"(exports) {
    "use strict";
    var utilContainsNewline = require_util_contains_newline();
    function flowIndentCheck(indent, fc, onError) {
      if (fc?.type === "flow-collection") {
        const end = fc.end[0];
        if (end.indent === indent && (end.source === "]" || end.source === "}") && utilContainsNewline.containsNewline(fc)) {
          const msg = "Flow end indicator should be more indented than parent";
          onError(end, "BAD_INDENT", msg, true);
        }
      }
    }
    exports.flowIndentCheck = flowIndentCheck;
  }
});

// node_modules/yaml/dist/compose/util-map-includes.js
var require_util_map_includes = __commonJS({
  "node_modules/yaml/dist/compose/util-map-includes.js"(exports) {
    "use strict";
    var identity = require_identity();
    function mapIncludes(ctx, items, search) {
      const { uniqueKeys } = ctx.options;
      if (uniqueKeys === false)
        return false;
      const isEqual = typeof uniqueKeys === "function" ? uniqueKeys : (a, b) => a === b || identity.isScalar(a) && identity.isScalar(b) && a.value === b.value;
      return items.some((pair) => isEqual(pair.key, search));
    }
    exports.mapIncludes = mapIncludes;
  }
});

// node_modules/yaml/dist/compose/resolve-block-map.js
var require_resolve_block_map = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-map.js"(exports) {
    "use strict";
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    var utilMapIncludes = require_util_map_includes();
    var startColMsg = "All mapping items must start at the same column";
    function resolveBlockMap({ composeNode, composeEmptyNode }, ctx, bm, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLMap.YAMLMap;
      const map = new NodeClass(ctx.schema);
      if (ctx.atRoot)
        ctx.atRoot = false;
      let offset = bm.offset;
      let commentEnd = null;
      for (const collItem of bm.items) {
        const { start, key, sep: sep5, value } = collItem;
        const keyProps = resolveProps.resolveProps(start, {
          indicator: "explicit-key-ind",
          next: key ?? sep5?.[0],
          offset,
          onError,
          parentIndent: bm.indent,
          startOnNewline: true
        });
        const implicitKey = !keyProps.found;
        if (implicitKey) {
          if (key) {
            if (key.type === "block-seq")
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "A block sequence may not be used as an implicit map key");
            else if ("indent" in key && key.indent !== bm.indent)
              onError(offset, "BAD_INDENT", startColMsg);
          }
          if (!keyProps.anchor && !keyProps.tag && !sep5) {
            commentEnd = keyProps.end;
            if (keyProps.comment) {
              if (map.comment)
                map.comment += "\n" + keyProps.comment;
              else
                map.comment = keyProps.comment;
            }
            continue;
          }
          if (keyProps.newlineAfterProp || utilContainsNewline.containsNewline(key)) {
            onError(key ?? start[start.length - 1], "MULTILINE_IMPLICIT_KEY", "Implicit keys need to be on a single line");
          }
        } else if (keyProps.found?.indent !== bm.indent) {
          onError(offset, "BAD_INDENT", startColMsg);
        }
        ctx.atKey = true;
        const keyStart = keyProps.end;
        const keyNode = key ? composeNode(ctx, key, keyProps, onError) : composeEmptyNode(ctx, keyStart, start, null, keyProps, onError);
        if (ctx.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bm.indent, key, onError);
        ctx.atKey = false;
        if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode))
          onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
        const valueProps = resolveProps.resolveProps(sep5 ?? [], {
          indicator: "map-value-ind",
          next: value,
          offset: keyNode.range[2],
          onError,
          parentIndent: bm.indent,
          startOnNewline: !key || key.type === "block-scalar"
        });
        offset = valueProps.end;
        if (valueProps.found) {
          if (implicitKey) {
            if (value?.type === "block-map" && !valueProps.hasNewline)
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "Nested mappings are not allowed in compact mappings");
            if (ctx.options.strict && keyProps.start < valueProps.found.offset - 1024)
              onError(keyNode.range, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit block mapping key");
          }
          const valueNode = value ? composeNode(ctx, value, valueProps, onError) : composeEmptyNode(ctx, offset, sep5, null, valueProps, onError);
          if (ctx.schema.compat)
            utilFlowIndentCheck.flowIndentCheck(bm.indent, value, onError);
          offset = valueNode.range[2];
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          map.items.push(pair);
        } else {
          if (implicitKey)
            onError(keyNode.range, "MISSING_CHAR", "Implicit map keys need to be followed by map values");
          if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          map.items.push(pair);
        }
      }
      if (commentEnd && commentEnd < offset)
        onError(commentEnd, "IMPOSSIBLE", "Map comment with trailing content");
      map.range = [bm.offset, offset, commentEnd ?? offset];
      return map;
    }
    exports.resolveBlockMap = resolveBlockMap;
  }
});

// node_modules/yaml/dist/compose/resolve-block-seq.js
var require_resolve_block_seq = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-seq.js"(exports) {
    "use strict";
    var YAMLSeq = require_YAMLSeq();
    var resolveProps = require_resolve_props();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    function resolveBlockSeq({ composeNode, composeEmptyNode }, ctx, bs, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLSeq.YAMLSeq;
      const seq = new NodeClass(ctx.schema);
      if (ctx.atRoot)
        ctx.atRoot = false;
      if (ctx.atKey)
        ctx.atKey = false;
      let offset = bs.offset;
      let commentEnd = null;
      for (const { start, value } of bs.items) {
        const props = resolveProps.resolveProps(start, {
          indicator: "seq-item-ind",
          next: value,
          offset,
          onError,
          parentIndent: bs.indent,
          startOnNewline: true
        });
        if (!props.found) {
          if (props.anchor || props.tag || value) {
            if (value?.type === "block-seq")
              onError(props.end, "BAD_INDENT", "All sequence items must start at the same column");
            else
              onError(offset, "MISSING_CHAR", "Sequence item without - indicator");
          } else {
            commentEnd = props.end;
            if (props.comment)
              seq.comment = props.comment;
            continue;
          }
        }
        const node = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, start, null, props, onError);
        if (ctx.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bs.indent, value, onError);
        offset = node.range[2];
        seq.items.push(node);
      }
      seq.range = [bs.offset, offset, commentEnd ?? offset];
      return seq;
    }
    exports.resolveBlockSeq = resolveBlockSeq;
  }
});

// node_modules/yaml/dist/compose/resolve-end.js
var require_resolve_end = __commonJS({
  "node_modules/yaml/dist/compose/resolve-end.js"(exports) {
    "use strict";
    function resolveEnd(end, offset, reqSpace, onError) {
      let comment2 = "";
      if (end) {
        let hasSpace = false;
        let sep5 = "";
        for (const token of end) {
          const { source, type } = token;
          switch (type) {
            case "space":
              hasSpace = true;
              break;
            case "comment": {
              if (reqSpace && !hasSpace)
                onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
              const cb = source.substring(1) || " ";
              if (!comment2)
                comment2 = cb;
              else
                comment2 += sep5 + cb;
              sep5 = "";
              break;
            }
            case "newline":
              if (comment2)
                sep5 += source;
              hasSpace = true;
              break;
            default:
              onError(token, "UNEXPECTED_TOKEN", `Unexpected ${type} at node end`);
          }
          offset += source.length;
        }
      }
      return { comment: comment2, offset };
    }
    exports.resolveEnd = resolveEnd;
  }
});

// node_modules/yaml/dist/compose/resolve-flow-collection.js
var require_resolve_flow_collection = __commonJS({
  "node_modules/yaml/dist/compose/resolve-flow-collection.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilMapIncludes = require_util_map_includes();
    var blockMsg = "Block collections are not allowed within flow collections";
    var isBlock = (token) => token && (token.type === "block-map" || token.type === "block-seq");
    function resolveFlowCollection({ composeNode, composeEmptyNode }, ctx, fc, onError, tag) {
      const isMap = fc.start.source === "{";
      const fcName = isMap ? "flow map" : "flow sequence";
      const NodeClass = tag?.nodeClass ?? (isMap ? YAMLMap.YAMLMap : YAMLSeq.YAMLSeq);
      const coll = new NodeClass(ctx.schema);
      coll.flow = true;
      const atRoot = ctx.atRoot;
      if (atRoot)
        ctx.atRoot = false;
      if (ctx.atKey)
        ctx.atKey = false;
      let offset = fc.offset + fc.start.source.length;
      for (let i = 0; i < fc.items.length; ++i) {
        const collItem = fc.items[i];
        const { start, key, sep: sep5, value } = collItem;
        const props = resolveProps.resolveProps(start, {
          flow: fcName,
          indicator: "explicit-key-ind",
          next: key ?? sep5?.[0],
          offset,
          onError,
          parentIndent: fc.indent,
          startOnNewline: false
        });
        if (!props.found) {
          if (!props.anchor && !props.tag && !sep5 && !value) {
            if (i === 0 && props.comma)
              onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
            else if (i < fc.items.length - 1)
              onError(props.start, "UNEXPECTED_TOKEN", `Unexpected empty item in ${fcName}`);
            if (props.comment) {
              if (coll.comment)
                coll.comment += "\n" + props.comment;
              else
                coll.comment = props.comment;
            }
            offset = props.end;
            continue;
          }
          if (!isMap && ctx.options.strict && utilContainsNewline.containsNewline(key))
            onError(
              key,
              // checked by containsNewline()
              "MULTILINE_IMPLICIT_KEY",
              "Implicit keys of flow sequence pairs need to be on a single line"
            );
        }
        if (i === 0) {
          if (props.comma)
            onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
        } else {
          if (!props.comma)
            onError(props.start, "MISSING_CHAR", `Missing , between ${fcName} items`);
          if (props.comment) {
            let prevItemComment = "";
            loop: for (const st2 of start) {
              switch (st2.type) {
                case "comma":
                case "space":
                  break;
                case "comment":
                  prevItemComment = st2.source.substring(1);
                  break loop;
                default:
                  break loop;
              }
            }
            if (prevItemComment) {
              let prev = coll.items[coll.items.length - 1];
              if (identity.isPair(prev))
                prev = prev.value ?? prev.key;
              if (prev.comment)
                prev.comment += "\n" + prevItemComment;
              else
                prev.comment = prevItemComment;
              props.comment = props.comment.substring(prevItemComment.length + 1);
            }
          }
        }
        if (!isMap && !sep5 && !props.found) {
          const valueNode = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, sep5, null, props, onError);
          coll.items.push(valueNode);
          offset = valueNode.range[2];
          if (isBlock(value))
            onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
        } else {
          ctx.atKey = true;
          const keyStart = props.end;
          const keyNode = key ? composeNode(ctx, key, props, onError) : composeEmptyNode(ctx, keyStart, start, null, props, onError);
          if (isBlock(key))
            onError(keyNode.range, "BLOCK_IN_FLOW", blockMsg);
          ctx.atKey = false;
          const valueProps = resolveProps.resolveProps(sep5 ?? [], {
            flow: fcName,
            indicator: "map-value-ind",
            next: value,
            offset: keyNode.range[2],
            onError,
            parentIndent: fc.indent,
            startOnNewline: false
          });
          if (valueProps.found) {
            if (!isMap && !props.found && ctx.options.strict) {
              if (sep5)
                for (const st2 of sep5) {
                  if (st2 === valueProps.found)
                    break;
                  if (st2.type === "newline") {
                    onError(st2, "MULTILINE_IMPLICIT_KEY", "Implicit keys of flow sequence pairs need to be on a single line");
                    break;
                  }
                }
              if (props.start < valueProps.found.offset - 1024)
                onError(valueProps.found, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit flow sequence key");
            }
          } else if (value) {
            if ("source" in value && value.source?.[0] === ":")
              onError(value, "MISSING_CHAR", `Missing space after : in ${fcName}`);
            else
              onError(valueProps.start, "MISSING_CHAR", `Missing , or : between ${fcName} items`);
          }
          const valueNode = value ? composeNode(ctx, value, valueProps, onError) : valueProps.found ? composeEmptyNode(ctx, valueProps.end, sep5, null, valueProps, onError) : null;
          if (valueNode) {
            if (isBlock(value))
              onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
          } else if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          if (isMap) {
            const map = coll;
            if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode))
              onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
            map.items.push(pair);
          } else {
            const map = new YAMLMap.YAMLMap(ctx.schema);
            map.flow = true;
            map.items.push(pair);
            const endRange = (valueNode ?? keyNode).range;
            map.range = [keyNode.range[0], endRange[1], endRange[2]];
            coll.items.push(map);
          }
          offset = valueNode ? valueNode.range[2] : valueProps.end;
        }
      }
      const expectedEnd = isMap ? "}" : "]";
      const [ce2, ...ee2] = fc.end;
      let cePos = offset;
      if (ce2?.source === expectedEnd)
        cePos = ce2.offset + ce2.source.length;
      else {
        const name = fcName[0].toUpperCase() + fcName.substring(1);
        const msg = atRoot ? `${name} must end with a ${expectedEnd}` : `${name} in block collection must be sufficiently indented and end with a ${expectedEnd}`;
        onError(offset, atRoot ? "MISSING_CHAR" : "BAD_INDENT", msg);
        if (ce2 && ce2.source.length !== 1)
          ee2.unshift(ce2);
      }
      if (ee2.length > 0) {
        const end = resolveEnd.resolveEnd(ee2, cePos, ctx.options.strict, onError);
        if (end.comment) {
          if (coll.comment)
            coll.comment += "\n" + end.comment;
          else
            coll.comment = end.comment;
        }
        coll.range = [fc.offset, cePos, end.offset];
      } else {
        coll.range = [fc.offset, cePos, cePos];
      }
      return coll;
    }
    exports.resolveFlowCollection = resolveFlowCollection;
  }
});

// node_modules/yaml/dist/compose/compose-collection.js
var require_compose_collection = __commonJS({
  "node_modules/yaml/dist/compose/compose-collection.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveBlockMap = require_resolve_block_map();
    var resolveBlockSeq = require_resolve_block_seq();
    var resolveFlowCollection = require_resolve_flow_collection();
    function resolveCollection(CN, ctx, token, onError, tagName, tag) {
      const coll = token.type === "block-map" ? resolveBlockMap.resolveBlockMap(CN, ctx, token, onError, tag) : token.type === "block-seq" ? resolveBlockSeq.resolveBlockSeq(CN, ctx, token, onError, tag) : resolveFlowCollection.resolveFlowCollection(CN, ctx, token, onError, tag);
      const Coll = coll.constructor;
      if (tagName === "!" || tagName === Coll.tagName) {
        coll.tag = Coll.tagName;
        return coll;
      }
      if (tagName)
        coll.tag = tagName;
      return coll;
    }
    function composeCollection(CN, ctx, token, props, onError) {
      const tagToken = props.tag;
      const tagName = !tagToken ? null : ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg));
      if (token.type === "block-seq") {
        const { anchor, newlineAfterProp: nl } = props;
        const lastProp = anchor && tagToken ? anchor.offset > tagToken.offset ? anchor : tagToken : anchor ?? tagToken;
        if (lastProp && (!nl || nl.offset < lastProp.offset)) {
          const message = "Missing newline after block sequence props";
          onError(lastProp, "MISSING_CHAR", message);
        }
      }
      const expType = token.type === "block-map" ? "map" : token.type === "block-seq" ? "seq" : token.start.source === "{" ? "map" : "seq";
      if (!tagToken || !tagName || tagName === "!" || tagName === YAMLMap.YAMLMap.tagName && expType === "map" || tagName === YAMLSeq.YAMLSeq.tagName && expType === "seq") {
        return resolveCollection(CN, ctx, token, onError, tagName);
      }
      let tag = ctx.schema.tags.find((t) => t.tag === tagName && t.collection === expType);
      if (!tag) {
        const kt2 = ctx.schema.knownTags[tagName];
        if (kt2?.collection === expType) {
          ctx.schema.tags.push(Object.assign({}, kt2, { default: false }));
          tag = kt2;
        } else {
          if (kt2) {
            onError(tagToken, "BAD_COLLECTION_TYPE", `${kt2.tag} used for ${expType} collection, but expects ${kt2.collection ?? "scalar"}`, true);
          } else {
            onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, true);
          }
          return resolveCollection(CN, ctx, token, onError, tagName);
        }
      }
      const coll = resolveCollection(CN, ctx, token, onError, tagName, tag);
      const res = tag.resolve?.(coll, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg), ctx.options) ?? coll;
      const node = identity.isNode(res) ? res : new Scalar.Scalar(res);
      node.range = coll.range;
      node.tag = tagName;
      if (tag?.format)
        node.format = tag.format;
      return node;
    }
    exports.composeCollection = composeCollection;
  }
});

// node_modules/yaml/dist/compose/resolve-block-scalar.js
var require_resolve_block_scalar = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-scalar.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    function resolveBlockScalar(ctx, scalar, onError) {
      const start = scalar.offset;
      const header = parseBlockScalarHeader(scalar, ctx.options.strict, onError);
      if (!header)
        return { value: "", type: null, comment: "", range: [start, start, start] };
      const type = header.mode === ">" ? Scalar.Scalar.BLOCK_FOLDED : Scalar.Scalar.BLOCK_LITERAL;
      const lines = scalar.source ? splitLines(scalar.source) : [];
      let chompStart = lines.length;
      for (let i = lines.length - 1; i >= 0; --i) {
        const content = lines[i][1];
        if (content === "" || content === "\r")
          chompStart = i;
        else
          break;
      }
      if (chompStart === 0) {
        const value2 = header.chomp === "+" && lines.length > 0 ? "\n".repeat(Math.max(1, lines.length - 1)) : "";
        let end2 = start + header.length;
        if (scalar.source)
          end2 += scalar.source.length;
        return { value: value2, type, comment: header.comment, range: [start, end2, end2] };
      }
      let trimIndent = scalar.indent + header.indent;
      let offset = scalar.offset + header.length;
      let contentStart = 0;
      for (let i = 0; i < chompStart; ++i) {
        const [indent, content] = lines[i];
        if (content === "" || content === "\r") {
          if (header.indent === 0 && indent.length > trimIndent)
            trimIndent = indent.length;
        } else {
          if (indent.length < trimIndent) {
            const message = "Block scalars with more-indented leading empty lines must use an explicit indentation indicator";
            onError(offset + indent.length, "MISSING_CHAR", message);
          }
          if (header.indent === 0)
            trimIndent = indent.length;
          contentStart = i;
          if (trimIndent === 0 && !ctx.atRoot) {
            const message = "Block scalar values in collections must be indented";
            onError(offset, "BAD_INDENT", message);
          }
          break;
        }
        offset += indent.length + content.length + 1;
      }
      for (let i = lines.length - 1; i >= chompStart; --i) {
        if (lines[i][0].length > trimIndent)
          chompStart = i + 1;
      }
      let value = "";
      let sep5 = "";
      let prevMoreIndented = false;
      for (let i = 0; i < contentStart; ++i)
        value += lines[i][0].slice(trimIndent) + "\n";
      for (let i = contentStart; i < chompStart; ++i) {
        let [indent, content] = lines[i];
        offset += indent.length + content.length + 1;
        const crlf = content[content.length - 1] === "\r";
        if (crlf)
          content = content.slice(0, -1);
        if (content && indent.length < trimIndent) {
          const src = header.indent ? "explicit indentation indicator" : "first line";
          const message = `Block scalar lines must not be less indented than their ${src}`;
          onError(offset - content.length - (crlf ? 2 : 1), "BAD_INDENT", message);
          indent = "";
        }
        if (type === Scalar.Scalar.BLOCK_LITERAL) {
          value += sep5 + indent.slice(trimIndent) + content;
          sep5 = "\n";
        } else if (indent.length > trimIndent || content[0] === "	") {
          if (sep5 === " ")
            sep5 = "\n";
          else if (!prevMoreIndented && sep5 === "\n")
            sep5 = "\n\n";
          value += sep5 + indent.slice(trimIndent) + content;
          sep5 = "\n";
          prevMoreIndented = true;
        } else if (content === "") {
          if (sep5 === "\n")
            value += "\n";
          else
            sep5 = "\n";
        } else {
          value += sep5 + content;
          sep5 = " ";
          prevMoreIndented = false;
        }
      }
      switch (header.chomp) {
        case "-":
          break;
        case "+":
          for (let i = chompStart; i < lines.length; ++i)
            value += "\n" + lines[i][0].slice(trimIndent);
          if (value[value.length - 1] !== "\n")
            value += "\n";
          break;
        default:
          value += "\n";
      }
      const end = start + header.length + scalar.source.length;
      return { value, type, comment: header.comment, range: [start, end, end] };
    }
    function parseBlockScalarHeader({ offset, props }, strict, onError) {
      if (props[0].type !== "block-scalar-header") {
        onError(props[0], "IMPOSSIBLE", "Block scalar header not found");
        return null;
      }
      const { source } = props[0];
      const mode = source[0];
      let indent = 0;
      let chomp = "";
      let error = -1;
      for (let i = 1; i < source.length; ++i) {
        const ch = source[i];
        if (!chomp && (ch === "-" || ch === "+"))
          chomp = ch;
        else {
          const n2 = Number(ch);
          if (!indent && n2)
            indent = n2;
          else if (error === -1)
            error = offset + i;
        }
      }
      if (error !== -1)
        onError(error, "UNEXPECTED_TOKEN", `Block scalar header includes extra characters: ${source}`);
      let hasSpace = false;
      let comment2 = "";
      let length = source.length;
      for (let i = 1; i < props.length; ++i) {
        const token = props[i];
        switch (token.type) {
          case "space":
            hasSpace = true;
          // fallthrough
          case "newline":
            length += token.source.length;
            break;
          case "comment":
            if (strict && !hasSpace) {
              const message = "Comments must be separated from other tokens by white space characters";
              onError(token, "MISSING_CHAR", message);
            }
            length += token.source.length;
            comment2 = token.source.substring(1);
            break;
          case "error":
            onError(token, "UNEXPECTED_TOKEN", token.message);
            length += token.source.length;
            break;
          /* istanbul ignore next should not happen */
          default: {
            const message = `Unexpected token in block scalar header: ${token.type}`;
            onError(token, "UNEXPECTED_TOKEN", message);
            const ts = token.source;
            if (ts && typeof ts === "string")
              length += ts.length;
          }
        }
      }
      return { mode, indent, chomp, comment: comment2, length };
    }
    function splitLines(source) {
      const split = source.split(/\n( *)/);
      const first = split[0];
      const m = first.match(/^( *)/);
      const line0 = m?.[1] ? [m[1], first.slice(m[1].length)] : ["", first];
      const lines = [line0];
      for (let i = 1; i < split.length; i += 2)
        lines.push([split[i], split[i + 1]]);
      return lines;
    }
    exports.resolveBlockScalar = resolveBlockScalar;
  }
});

// node_modules/yaml/dist/compose/resolve-flow-scalar.js
var require_resolve_flow_scalar = __commonJS({
  "node_modules/yaml/dist/compose/resolve-flow-scalar.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    var resolveEnd = require_resolve_end();
    function resolveFlowScalar(scalar, strict, onError) {
      const { offset, type, source, end } = scalar;
      let _type;
      let value;
      const _onError = (rel, code2, msg) => onError(offset + rel, code2, msg);
      switch (type) {
        case "scalar":
          _type = Scalar.Scalar.PLAIN;
          value = plainValue(source, _onError);
          break;
        case "single-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_SINGLE;
          value = singleQuotedValue(source, _onError);
          break;
        case "double-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_DOUBLE;
          value = doubleQuotedValue(source, _onError);
          break;
        /* istanbul ignore next should not happen */
        default:
          onError(scalar, "UNEXPECTED_TOKEN", `Expected a flow scalar value, but found: ${type}`);
          return {
            value: "",
            type: null,
            comment: "",
            range: [offset, offset + source.length, offset + source.length]
          };
      }
      const valueEnd = offset + source.length;
      const re2 = resolveEnd.resolveEnd(end, valueEnd, strict, onError);
      return {
        value,
        type: _type,
        comment: re2.comment,
        range: [offset, valueEnd, re2.offset]
      };
    }
    function plainValue(source, onError) {
      let badChar = "";
      switch (source[0]) {
        /* istanbul ignore next should not happen */
        case "	":
          badChar = "a tab character";
          break;
        case ",":
          badChar = "flow indicator character ,";
          break;
        case "%":
          badChar = "directive indicator character %";
          break;
        case "|":
        case ">": {
          badChar = `block scalar indicator ${source[0]}`;
          break;
        }
        case "@":
        case "`": {
          badChar = `reserved character ${source[0]}`;
          break;
        }
      }
      if (badChar)
        onError(0, "BAD_SCALAR_START", `Plain value cannot start with ${badChar}`);
      return unfoldLines(source);
    }
    function singleQuotedValue(source, onError) {
      if (source[source.length - 1] !== "'" || source.length === 1)
        onError(source.length, "MISSING_CHAR", "Missing closing 'quote");
      return unfoldLines(source.slice(1, -1)).replace(/''/g, "'");
    }
    function unfoldLines(source) {
      const line = /(.*?)\r?\n/sy;
      let match2 = line.exec(source);
      if (!match2)
        return source;
      let trimEnd, trimBoth;
      try {
        trimEnd = new RegExp("(?<![ 	])[ 	]+$");
        trimBoth = new RegExp("^[ 	]+|(?<![ 	])[ 	]+$", "g");
      } catch {
        trimEnd = /[ \t]+$/;
        trimBoth = /^[ \t]+|[ \t]+$/g;
      }
      let res = match2[1].replace(trimEnd, "");
      let sep5 = " ";
      let pos = line.lastIndex;
      while (match2 = line.exec(source)) {
        const lm = match2[1].replace(trimBoth, "");
        if (lm === "") {
          if (sep5 === "\n")
            res += sep5;
          else
            sep5 = "\n";
        } else {
          res += sep5 + lm;
          sep5 = " ";
        }
        pos = line.lastIndex;
      }
      const last = /[ \t]*(.*)/sy;
      last.lastIndex = pos;
      match2 = last.exec(source);
      return res + sep5 + (match2?.[1] ?? "");
    }
    function doubleQuotedValue(source, onError) {
      let res = "";
      for (let i = 1; i < source.length - 1; ++i) {
        const ch = source[i];
        if (ch === "\r" && source[i + 1] === "\n")
          continue;
        if (ch === "\n") {
          const { fold, offset } = foldNewline(source, i);
          res += fold;
          i = offset;
        } else if (ch === "\\") {
          let next = source[++i];
          const cc = escapeCodes[next];
          if (cc)
            res += cc;
          else if (next === "\n") {
            next = source[i + 1];
            while (next === " " || next === "	")
              next = source[++i + 1];
          } else if (next === "\r" && source[i + 1] === "\n") {
            next = source[++i + 1];
            while (next === " " || next === "	")
              next = source[++i + 1];
          } else if (next === "x" || next === "u" || next === "U") {
            const length = next === "x" ? 2 : next === "u" ? 4 : 8;
            res += parseCharCode(source, i + 1, length, onError);
            i += length;
          } else {
            const raw = source.substr(i - 1, 2);
            onError(i - 1, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
            res += raw;
          }
        } else if (ch === " " || ch === "	") {
          const wsStart = i;
          let next = source[i + 1];
          while (next === " " || next === "	")
            next = source[++i + 1];
          if (next !== "\n" && !(next === "\r" && source[i + 2] === "\n"))
            res += i > wsStart ? source.slice(wsStart, i + 1) : ch;
        } else {
          res += ch;
        }
      }
      if (source[source.length - 1] !== '"' || source.length === 1)
        onError(source.length, "MISSING_CHAR", 'Missing closing "quote');
      return res;
    }
    function foldNewline(source, offset) {
      let fold = "";
      let ch = source[offset + 1];
      while (ch === " " || ch === "	" || ch === "\n" || ch === "\r") {
        if (ch === "\r" && source[offset + 2] !== "\n")
          break;
        if (ch === "\n")
          fold += "\n";
        offset += 1;
        ch = source[offset + 1];
      }
      if (!fold)
        fold = " ";
      return { fold, offset };
    }
    var escapeCodes = {
      "0": "\0",
      // null character
      a: "\x07",
      // bell character
      b: "\b",
      // backspace
      e: "\x1B",
      // escape character
      f: "\f",
      // form feed
      n: "\n",
      // line feed
      r: "\r",
      // carriage return
      t: "	",
      // horizontal tab
      v: "\v",
      // vertical tab
      N: "\x85",
      // Unicode next line
      _: "\xA0",
      // Unicode non-breaking space
      L: "\u2028",
      // Unicode line separator
      P: "\u2029",
      // Unicode paragraph separator
      " ": " ",
      '"': '"',
      "/": "/",
      "\\": "\\",
      "	": "	"
    };
    function parseCharCode(source, offset, length, onError) {
      const cc = source.substr(offset, length);
      const ok = cc.length === length && /^[0-9a-fA-F]+$/.test(cc);
      const code2 = ok ? parseInt(cc, 16) : NaN;
      try {
        return String.fromCodePoint(code2);
      } catch {
        const raw = source.substr(offset - 2, length + 2);
        onError(offset - 2, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
        return raw;
      }
    }
    exports.resolveFlowScalar = resolveFlowScalar;
  }
});

// node_modules/yaml/dist/compose/compose-scalar.js
var require_compose_scalar = __commonJS({
  "node_modules/yaml/dist/compose/compose-scalar.js"(exports) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    function composeScalar(ctx, token, tagToken, onError) {
      const { value, type, comment: comment2, range } = token.type === "block-scalar" ? resolveBlockScalar.resolveBlockScalar(ctx, token, onError) : resolveFlowScalar.resolveFlowScalar(token, ctx.options.strict, onError);
      const tagName = tagToken ? ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg)) : null;
      let tag;
      if (ctx.options.stringKeys && ctx.atKey) {
        tag = ctx.schema[identity.SCALAR];
      } else if (tagName)
        tag = findScalarTagByName(ctx.schema, value, tagName, tagToken, onError);
      else if (token.type === "scalar")
        tag = findScalarTagByTest(ctx, value, token, onError);
      else
        tag = ctx.schema[identity.SCALAR];
      let scalar;
      try {
        const res = tag.resolve(value, (msg) => onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg), ctx.options);
        scalar = identity.isScalar(res) ? res : new Scalar.Scalar(res);
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg);
        scalar = new Scalar.Scalar(value);
      }
      scalar.range = range;
      scalar.source = value;
      if (type)
        scalar.type = type;
      if (tagName)
        scalar.tag = tagName;
      if (tag.format)
        scalar.format = tag.format;
      if (comment2)
        scalar.comment = comment2;
      return scalar;
    }
    function findScalarTagByName(schema, value, tagName, tagToken, onError) {
      if (tagName === "!")
        return schema[identity.SCALAR];
      const matchWithTest = [];
      for (const tag of schema.tags) {
        if (!tag.collection && tag.tag === tagName) {
          if (tag.default && tag.test)
            matchWithTest.push(tag);
          else
            return tag;
        }
      }
      for (const tag of matchWithTest)
        if (tag.test?.test(value))
          return tag;
      const kt2 = schema.knownTags[tagName];
      if (kt2 && !kt2.collection) {
        schema.tags.push(Object.assign({}, kt2, { default: false, test: void 0 }));
        return kt2;
      }
      onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, tagName !== "tag:yaml.org,2002:str");
      return schema[identity.SCALAR];
    }
    function findScalarTagByTest({ atKey, directives, schema }, value, token, onError) {
      const tag = schema.tags.find((tag2) => (tag2.default === true || atKey && tag2.default === "key") && tag2.test?.test(value)) || schema[identity.SCALAR];
      if (schema.compat) {
        const compat = schema.compat.find((tag2) => tag2.default && tag2.test?.test(value)) ?? schema[identity.SCALAR];
        if (tag.tag !== compat.tag) {
          const ts = directives.tagString(tag.tag);
          const cs = directives.tagString(compat.tag);
          const msg = `Value may be parsed as either ${ts} or ${cs}`;
          onError(token, "TAG_RESOLVE_FAILED", msg, true);
        }
      }
      return tag;
    }
    exports.composeScalar = composeScalar;
  }
});

// node_modules/yaml/dist/compose/util-empty-scalar-position.js
var require_util_empty_scalar_position = __commonJS({
  "node_modules/yaml/dist/compose/util-empty-scalar-position.js"(exports) {
    "use strict";
    function emptyScalarPosition(offset, before, pos) {
      if (before) {
        pos ?? (pos = before.length);
        for (let i = pos - 1; i >= 0; --i) {
          let st2 = before[i];
          switch (st2.type) {
            case "space":
            case "comment":
            case "newline":
              offset -= st2.source.length;
              continue;
          }
          st2 = before[++i];
          while (st2?.type === "space") {
            offset += st2.source.length;
            st2 = before[++i];
          }
          break;
        }
      }
      return offset;
    }
    exports.emptyScalarPosition = emptyScalarPosition;
  }
});

// node_modules/yaml/dist/compose/compose-node.js
var require_compose_node = __commonJS({
  "node_modules/yaml/dist/compose/compose-node.js"(exports) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var composeCollection = require_compose_collection();
    var composeScalar = require_compose_scalar();
    var resolveEnd = require_resolve_end();
    var utilEmptyScalarPosition = require_util_empty_scalar_position();
    var CN = { composeNode, composeEmptyNode };
    function composeNode(ctx, token, props, onError) {
      const atKey = ctx.atKey;
      const { spaceBefore, comment: comment2, anchor, tag } = props;
      let node;
      let isSrcToken = true;
      switch (token.type) {
        case "alias":
          node = composeAlias(ctx, token, onError);
          if (anchor || tag)
            onError(token, "ALIAS_PROPS", "An alias node must not specify any properties");
          break;
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "block-scalar":
          node = composeScalar.composeScalar(ctx, token, tag, onError);
          if (anchor)
            node.anchor = anchor.source.substring(1);
          break;
        case "block-map":
        case "block-seq":
        case "flow-collection":
          try {
            node = composeCollection.composeCollection(CN, ctx, token, props, onError);
            if (anchor)
              node.anchor = anchor.source.substring(1);
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            onError(token, "RESOURCE_EXHAUSTION", message);
          }
          break;
        default: {
          const message = token.type === "error" ? token.message : `Unsupported token (type: ${token.type})`;
          onError(token, "UNEXPECTED_TOKEN", message);
          isSrcToken = false;
        }
      }
      node ?? (node = composeEmptyNode(ctx, token.offset, void 0, null, props, onError));
      if (anchor && node.anchor === "")
        onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
      if (atKey && ctx.options.stringKeys && (!identity.isScalar(node) || typeof node.value !== "string" || node.tag && node.tag !== "tag:yaml.org,2002:str")) {
        const msg = "With stringKeys, all keys must be strings";
        onError(tag ?? token, "NON_STRING_KEY", msg);
      }
      if (spaceBefore)
        node.spaceBefore = true;
      if (comment2) {
        if (token.type === "scalar" && token.source === "")
          node.comment = comment2;
        else
          node.commentBefore = comment2;
      }
      if (ctx.options.keepSourceTokens && isSrcToken)
        node.srcToken = token;
      return node;
    }
    function composeEmptyNode(ctx, offset, before, pos, { spaceBefore, comment: comment2, anchor, tag, end }, onError) {
      const token = {
        type: "scalar",
        offset: utilEmptyScalarPosition.emptyScalarPosition(offset, before, pos),
        indent: -1,
        source: ""
      };
      const node = composeScalar.composeScalar(ctx, token, tag, onError);
      if (anchor) {
        node.anchor = anchor.source.substring(1);
        if (node.anchor === "")
          onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
      }
      if (spaceBefore)
        node.spaceBefore = true;
      if (comment2) {
        node.comment = comment2;
        node.range[2] = end;
      }
      return node;
    }
    function composeAlias({ options }, { offset, source, end }, onError) {
      const alias = new Alias.Alias(source.substring(1));
      if (alias.source === "")
        onError(offset, "BAD_ALIAS", "Alias cannot be an empty string");
      if (alias.source.endsWith(":"))
        onError(offset + source.length - 1, "BAD_ALIAS", "Alias ending in : is ambiguous", true);
      const valueEnd = offset + source.length;
      const re2 = resolveEnd.resolveEnd(end, valueEnd, options.strict, onError);
      alias.range = [offset, valueEnd, re2.offset];
      if (re2.comment)
        alias.comment = re2.comment;
      return alias;
    }
    exports.composeEmptyNode = composeEmptyNode;
    exports.composeNode = composeNode;
  }
});

// node_modules/yaml/dist/compose/compose-doc.js
var require_compose_doc = __commonJS({
  "node_modules/yaml/dist/compose/compose-doc.js"(exports) {
    "use strict";
    var Document = require_Document();
    var composeNode = require_compose_node();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    function composeDoc(options, directives, { offset, start, value, end }, onError) {
      const opts = Object.assign({ _directives: directives }, options);
      const doc = new Document.Document(void 0, opts);
      const ctx = {
        atKey: false,
        atRoot: true,
        directives: doc.directives,
        options: doc.options,
        schema: doc.schema
      };
      const props = resolveProps.resolveProps(start, {
        indicator: "doc-start",
        next: value ?? end?.[0],
        offset,
        onError,
        parentIndent: 0,
        startOnNewline: true
      });
      if (props.found) {
        doc.directives.docStart = true;
        if (value && (value.type === "block-map" || value.type === "block-seq") && !props.hasNewline)
          onError(props.end, "MISSING_CHAR", "Block collection cannot start on same line with directives-end marker");
      }
      doc.contents = value ? composeNode.composeNode(ctx, value, props, onError) : composeNode.composeEmptyNode(ctx, props.end, start, null, props, onError);
      const contentEnd = doc.contents.range[2];
      const re2 = resolveEnd.resolveEnd(end, contentEnd, false, onError);
      if (re2.comment)
        doc.comment = re2.comment;
      doc.range = [offset, contentEnd, re2.offset];
      return doc;
    }
    exports.composeDoc = composeDoc;
  }
});

// node_modules/yaml/dist/compose/composer.js
var require_composer = __commonJS({
  "node_modules/yaml/dist/compose/composer.js"(exports) {
    "use strict";
    var node_process = __require("process");
    var directives = require_directives();
    var Document = require_Document();
    var errors = require_errors();
    var identity = require_identity();
    var composeDoc = require_compose_doc();
    var resolveEnd = require_resolve_end();
    function getErrorPos(src) {
      if (typeof src === "number")
        return [src, src + 1];
      if (Array.isArray(src))
        return src.length === 2 ? src : [src[0], src[1]];
      const { offset, source } = src;
      return [offset, offset + (typeof source === "string" ? source.length : 1)];
    }
    function parsePrelude(prelude) {
      let comment2 = "";
      let atComment = false;
      let afterEmptyLine = false;
      for (let i = 0; i < prelude.length; ++i) {
        const source = prelude[i];
        switch (source[0]) {
          case "#":
            comment2 += (comment2 === "" ? "" : afterEmptyLine ? "\n\n" : "\n") + (source.substring(1) || " ");
            atComment = true;
            afterEmptyLine = false;
            break;
          case "%":
            if (prelude[i + 1]?.[0] !== "#")
              i += 1;
            atComment = false;
            break;
          default:
            if (!atComment)
              afterEmptyLine = true;
            atComment = false;
        }
      }
      return { comment: comment2, afterEmptyLine };
    }
    var Composer = class {
      constructor(options = {}) {
        this.doc = null;
        this.atDirectives = false;
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
        this.onError = (source, code2, message, warning) => {
          const pos = getErrorPos(source);
          if (warning)
            this.warnings.push(new errors.YAMLWarning(pos, code2, message));
          else
            this.errors.push(new errors.YAMLParseError(pos, code2, message));
        };
        this.directives = new directives.Directives({ version: options.version || "1.2" });
        this.options = options;
      }
      decorate(doc, afterDoc) {
        const { comment: comment2, afterEmptyLine } = parsePrelude(this.prelude);
        if (comment2) {
          const dc = doc.contents;
          if (afterDoc) {
            doc.comment = doc.comment ? `${doc.comment}
${comment2}` : comment2;
          } else if (afterEmptyLine || doc.directives.docStart || !dc) {
            doc.commentBefore = comment2;
          } else if (identity.isCollection(dc) && !dc.flow && dc.items.length > 0) {
            let it2 = dc.items[0];
            if (identity.isPair(it2))
              it2 = it2.key;
            const cb = it2.commentBefore;
            it2.commentBefore = cb ? `${comment2}
${cb}` : comment2;
          } else {
            const cb = dc.commentBefore;
            dc.commentBefore = cb ? `${comment2}
${cb}` : comment2;
          }
        }
        if (afterDoc) {
          for (let i = 0; i < this.errors.length; ++i)
            doc.errors.push(this.errors[i]);
          for (let i = 0; i < this.warnings.length; ++i)
            doc.warnings.push(this.warnings[i]);
        } else {
          doc.errors = this.errors;
          doc.warnings = this.warnings;
        }
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
      }
      /**
       * Current stream status information.
       *
       * Mostly useful at the end of input for an empty stream.
       */
      streamInfo() {
        return {
          comment: parsePrelude(this.prelude).comment,
          directives: this.directives,
          errors: this.errors,
          warnings: this.warnings
        };
      }
      /**
       * Compose tokens into documents.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *compose(tokens, forceDoc = false, endOffset = -1) {
        for (const token of tokens)
          yield* this.next(token);
        yield* this.end(forceDoc, endOffset);
      }
      /** Advance the composer by one CST token. */
      *next(token) {
        if (node_process.env.LOG_STREAM)
          console.dir(token, { depth: null });
        switch (token.type) {
          case "directive":
            this.directives.add(token.source, (offset, message, warning) => {
              const pos = getErrorPos(token);
              pos[0] += offset;
              this.onError(pos, "BAD_DIRECTIVE", message, warning);
            });
            this.prelude.push(token.source);
            this.atDirectives = true;
            break;
          case "document": {
            const doc = composeDoc.composeDoc(this.options, this.directives, token, this.onError);
            if (this.atDirectives && !doc.directives.docStart)
              this.onError(token, "MISSING_CHAR", "Missing directives-end/doc-start indicator line");
            this.decorate(doc, false);
            if (this.doc)
              yield this.doc;
            this.doc = doc;
            this.atDirectives = false;
            break;
          }
          case "byte-order-mark":
          case "space":
            break;
          case "comment":
          case "newline":
            this.prelude.push(token.source);
            break;
          case "error": {
            const msg = token.source ? `${token.message}: ${JSON.stringify(token.source)}` : token.message;
            const error = new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg);
            if (this.atDirectives || !this.doc)
              this.errors.push(error);
            else
              this.doc.errors.push(error);
            break;
          }
          case "doc-end": {
            if (!this.doc) {
              const msg = "Unexpected doc-end without preceding document";
              this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg));
              break;
            }
            this.doc.directives.docEnd = true;
            const end = resolveEnd.resolveEnd(token.end, token.offset + token.source.length, this.doc.options.strict, this.onError);
            this.decorate(this.doc, true);
            if (end.comment) {
              const dc = this.doc.comment;
              this.doc.comment = dc ? `${dc}
${end.comment}` : end.comment;
            }
            this.doc.range[2] = end.offset;
            break;
          }
          default:
            this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", `Unsupported token ${token.type}`));
        }
      }
      /**
       * Call at end of input to yield any remaining document.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *end(forceDoc = false, endOffset = -1) {
        if (this.doc) {
          this.decorate(this.doc, true);
          yield this.doc;
          this.doc = null;
        } else if (forceDoc) {
          const opts = Object.assign({ _directives: this.directives }, this.options);
          const doc = new Document.Document(void 0, opts);
          if (this.atDirectives)
            this.onError(endOffset, "MISSING_CHAR", "Missing directives-end indicator line");
          doc.range = [0, endOffset, endOffset];
          this.decorate(doc, false);
          yield doc;
        }
      }
    };
    exports.Composer = Composer;
  }
});

// node_modules/yaml/dist/parse/cst-scalar.js
var require_cst_scalar = __commonJS({
  "node_modules/yaml/dist/parse/cst-scalar.js"(exports) {
    "use strict";
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    var errors = require_errors();
    var stringifyString = require_stringifyString();
    function resolveAsScalar(token, strict = true, onError) {
      if (token) {
        const _onError = (pos, code2, message) => {
          const offset = typeof pos === "number" ? pos : Array.isArray(pos) ? pos[0] : pos.offset;
          if (onError)
            onError(offset, code2, message);
          else
            throw new errors.YAMLParseError([offset, offset + 1], code2, message);
        };
        switch (token.type) {
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return resolveFlowScalar.resolveFlowScalar(token, strict, _onError);
          case "block-scalar":
            return resolveBlockScalar.resolveBlockScalar({ options: { strict } }, token, _onError);
        }
      }
      return null;
    }
    function createScalarToken(value, context) {
      const { implicitKey = false, indent, inFlow = false, offset = -1, type = "PLAIN" } = context;
      const source = stringifyString.stringifyString({ type, value }, {
        implicitKey,
        indent: indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      const end = context.end ?? [
        { type: "newline", offset: -1, indent, source: "\n" }
      ];
      switch (source[0]) {
        case "|":
        case ">": {
          const he2 = source.indexOf("\n");
          const head = source.substring(0, he2);
          const body = source.substring(he2 + 1) + "\n";
          const props = [
            { type: "block-scalar-header", offset, indent, source: head }
          ];
          if (!addEndtoBlockProps(props, end))
            props.push({ type: "newline", offset: -1, indent, source: "\n" });
          return { type: "block-scalar", offset, indent, props, source: body };
        }
        case '"':
          return { type: "double-quoted-scalar", offset, indent, source, end };
        case "'":
          return { type: "single-quoted-scalar", offset, indent, source, end };
        default:
          return { type: "scalar", offset, indent, source, end };
      }
    }
    function setScalarValue(token, value, context = {}) {
      let { afterKey = false, implicitKey = false, inFlow = false, type } = context;
      let indent = "indent" in token ? token.indent : null;
      if (afterKey && typeof indent === "number")
        indent += 2;
      if (!type)
        switch (token.type) {
          case "single-quoted-scalar":
            type = "QUOTE_SINGLE";
            break;
          case "double-quoted-scalar":
            type = "QUOTE_DOUBLE";
            break;
          case "block-scalar": {
            const header = token.props[0];
            if (header.type !== "block-scalar-header")
              throw new Error("Invalid block scalar header");
            type = header.source[0] === ">" ? "BLOCK_FOLDED" : "BLOCK_LITERAL";
            break;
          }
          default:
            type = "PLAIN";
        }
      const source = stringifyString.stringifyString({ type, value }, {
        implicitKey: implicitKey || indent === null,
        indent: indent !== null && indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      switch (source[0]) {
        case "|":
        case ">":
          setBlockScalarValue(token, source);
          break;
        case '"':
          setFlowScalarValue(token, source, "double-quoted-scalar");
          break;
        case "'":
          setFlowScalarValue(token, source, "single-quoted-scalar");
          break;
        default:
          setFlowScalarValue(token, source, "scalar");
      }
    }
    function setBlockScalarValue(token, source) {
      const he2 = source.indexOf("\n");
      const head = source.substring(0, he2);
      const body = source.substring(he2 + 1) + "\n";
      if (token.type === "block-scalar") {
        const header = token.props[0];
        if (header.type !== "block-scalar-header")
          throw new Error("Invalid block scalar header");
        header.source = head;
        token.source = body;
      } else {
        const { offset } = token;
        const indent = "indent" in token ? token.indent : -1;
        const props = [
          { type: "block-scalar-header", offset, indent, source: head }
        ];
        if (!addEndtoBlockProps(props, "end" in token ? token.end : void 0))
          props.push({ type: "newline", offset: -1, indent, source: "\n" });
        for (const key of Object.keys(token))
          if (key !== "type" && key !== "offset")
            delete token[key];
        Object.assign(token, { type: "block-scalar", indent, props, source: body });
      }
    }
    function addEndtoBlockProps(props, end) {
      if (end)
        for (const st2 of end)
          switch (st2.type) {
            case "space":
            case "comment":
              props.push(st2);
              break;
            case "newline":
              props.push(st2);
              return true;
          }
      return false;
    }
    function setFlowScalarValue(token, source, type) {
      switch (token.type) {
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          token.type = type;
          token.source = source;
          break;
        case "block-scalar": {
          const end = token.props.slice(1);
          let oa = source.length;
          if (token.props[0].type === "block-scalar-header")
            oa -= token.props[0].source.length;
          for (const tok of end)
            tok.offset += oa;
          delete token.props;
          Object.assign(token, { type, source, end });
          break;
        }
        case "block-map":
        case "block-seq": {
          const offset = token.offset + source.length;
          const nl = { type: "newline", offset, indent: token.indent, source: "\n" };
          delete token.items;
          Object.assign(token, { type, source, end: [nl] });
          break;
        }
        default: {
          const indent = "indent" in token ? token.indent : -1;
          const end = "end" in token && Array.isArray(token.end) ? token.end.filter((st2) => st2.type === "space" || st2.type === "comment" || st2.type === "newline") : [];
          for (const key of Object.keys(token))
            if (key !== "type" && key !== "offset")
              delete token[key];
          Object.assign(token, { type, indent, source, end });
        }
      }
    }
    exports.createScalarToken = createScalarToken;
    exports.resolveAsScalar = resolveAsScalar;
    exports.setScalarValue = setScalarValue;
  }
});

// node_modules/yaml/dist/parse/cst-stringify.js
var require_cst_stringify = __commonJS({
  "node_modules/yaml/dist/parse/cst-stringify.js"(exports) {
    "use strict";
    var stringify = (cst) => "type" in cst ? stringifyToken(cst) : stringifyItem(cst);
    function stringifyToken(token) {
      switch (token.type) {
        case "block-scalar": {
          let res = "";
          for (const tok of token.props)
            res += stringifyToken(tok);
          return res + token.source;
        }
        case "block-map":
        case "block-seq": {
          let res = "";
          for (const item of token.items)
            res += stringifyItem(item);
          return res;
        }
        case "flow-collection": {
          let res = token.start.source;
          for (const item of token.items)
            res += stringifyItem(item);
          for (const st2 of token.end)
            res += st2.source;
          return res;
        }
        case "document": {
          let res = stringifyItem(token);
          if (token.end)
            for (const st2 of token.end)
              res += st2.source;
          return res;
        }
        default: {
          let res = token.source;
          if ("end" in token && token.end)
            for (const st2 of token.end)
              res += st2.source;
          return res;
        }
      }
    }
    function stringifyItem({ start, key, sep: sep5, value }) {
      let res = "";
      for (const st2 of start)
        res += st2.source;
      if (key)
        res += stringifyToken(key);
      if (sep5)
        for (const st2 of sep5)
          res += st2.source;
      if (value)
        res += stringifyToken(value);
      return res;
    }
    exports.stringify = stringify;
  }
});

// node_modules/yaml/dist/parse/cst-visit.js
var require_cst_visit = __commonJS({
  "node_modules/yaml/dist/parse/cst-visit.js"(exports) {
    "use strict";
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove item");
    function visit(cst, visitor) {
      if ("type" in cst && cst.type === "document")
        cst = { start: cst.start, value: cst.value };
      _visit(Object.freeze([]), cst, visitor);
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP;
    visit.REMOVE = REMOVE;
    visit.itemAtPath = (cst, path5) => {
      let item = cst;
      for (const [field2, index] of path5) {
        const tok = item?.[field2];
        if (tok && "items" in tok) {
          item = tok.items[index];
        } else
          return void 0;
      }
      return item;
    };
    visit.parentCollection = (cst, path5) => {
      const parent = visit.itemAtPath(cst, path5.slice(0, -1));
      const field2 = path5[path5.length - 1][0];
      const coll = parent?.[field2];
      if (coll && "items" in coll)
        return coll;
      throw new Error("Parent collection not found");
    };
    function _visit(path5, item, visitor) {
      let ctrl = visitor(item, path5);
      if (typeof ctrl === "symbol")
        return ctrl;
      for (const field2 of ["key", "value"]) {
        const token = item[field2];
        if (token && "items" in token) {
          for (let i = 0; i < token.items.length; ++i) {
            const ci = _visit(Object.freeze(path5.concat([[field2, i]])), token.items[i], visitor);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              token.items.splice(i, 1);
              i -= 1;
            }
          }
          if (typeof ctrl === "function" && field2 === "key")
            ctrl = ctrl(item, path5);
        }
      }
      return typeof ctrl === "function" ? ctrl(item, path5) : ctrl;
    }
    exports.visit = visit;
  }
});

// node_modules/yaml/dist/parse/cst.js
var require_cst = __commonJS({
  "node_modules/yaml/dist/parse/cst.js"(exports) {
    "use strict";
    var cstScalar = require_cst_scalar();
    var cstStringify = require_cst_stringify();
    var cstVisit = require_cst_visit();
    var BOM = "\uFEFF";
    var DOCUMENT = "";
    var FLOW_END = "";
    var SCALAR = "";
    var isCollection = (token) => !!token && "items" in token;
    var isScalar = (token) => !!token && (token.type === "scalar" || token.type === "single-quoted-scalar" || token.type === "double-quoted-scalar" || token.type === "block-scalar");
    function prettyToken(token) {
      switch (token) {
        case BOM:
          return "<BOM>";
        case DOCUMENT:
          return "<DOC>";
        case FLOW_END:
          return "<FLOW_END>";
        case SCALAR:
          return "<SCALAR>";
        default:
          return JSON.stringify(token);
      }
    }
    function tokenType(source) {
      switch (source) {
        case BOM:
          return "byte-order-mark";
        case DOCUMENT:
          return "doc-mode";
        case FLOW_END:
          return "flow-error-end";
        case SCALAR:
          return "scalar";
        case "---":
          return "doc-start";
        case "...":
          return "doc-end";
        case "":
        case "\n":
        case "\r\n":
          return "newline";
        case "-":
          return "seq-item-ind";
        case "?":
          return "explicit-key-ind";
        case ":":
          return "map-value-ind";
        case "{":
          return "flow-map-start";
        case "}":
          return "flow-map-end";
        case "[":
          return "flow-seq-start";
        case "]":
          return "flow-seq-end";
        case ",":
          return "comma";
      }
      switch (source[0]) {
        case " ":
        case "	":
          return "space";
        case "#":
          return "comment";
        case "%":
          return "directive-line";
        case "*":
          return "alias";
        case "&":
          return "anchor";
        case "!":
          return "tag";
        case "'":
          return "single-quoted-scalar";
        case '"':
          return "double-quoted-scalar";
        case "|":
        case ">":
          return "block-scalar-header";
      }
      return null;
    }
    exports.createScalarToken = cstScalar.createScalarToken;
    exports.resolveAsScalar = cstScalar.resolveAsScalar;
    exports.setScalarValue = cstScalar.setScalarValue;
    exports.stringify = cstStringify.stringify;
    exports.visit = cstVisit.visit;
    exports.BOM = BOM;
    exports.DOCUMENT = DOCUMENT;
    exports.FLOW_END = FLOW_END;
    exports.SCALAR = SCALAR;
    exports.isCollection = isCollection;
    exports.isScalar = isScalar;
    exports.prettyToken = prettyToken;
    exports.tokenType = tokenType;
  }
});

// node_modules/yaml/dist/parse/lexer.js
var require_lexer = __commonJS({
  "node_modules/yaml/dist/parse/lexer.js"(exports) {
    "use strict";
    var cst = require_cst();
    function isEmpty2(ch) {
      switch (ch) {
        case void 0:
        case " ":
        case "\n":
        case "\r":
        case "	":
          return true;
        default:
          return false;
      }
    }
    var hexDigits = new Set("0123456789ABCDEFabcdef");
    var tagChars = new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()");
    var flowIndicatorChars = new Set(",[]{}");
    var invalidAnchorChars = new Set(" ,[]{}\n\r	");
    var isNotAnchorChar = (ch) => !ch || invalidAnchorChars.has(ch);
    var Lexer = class {
      constructor() {
        this.atEnd = false;
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        this.buffer = "";
        this.flowKey = false;
        this.flowLevel = 0;
        this.indentNext = 0;
        this.indentValue = 0;
        this.lineEndPos = null;
        this.next = null;
        this.pos = 0;
      }
      /**
       * Generate YAML tokens from the `source` string. If `incomplete`,
       * a part of the last line may be left as a buffer for the next call.
       *
       * @returns A generator of lexical tokens
       */
      *lex(source, incomplete = false) {
        if (source) {
          if (typeof source !== "string")
            throw TypeError("source is not a string");
          this.buffer = this.buffer ? this.buffer + source : source;
          this.lineEndPos = null;
        }
        this.atEnd = !incomplete;
        let next = this.next ?? "stream";
        while (next && (incomplete || this.hasChars(1)))
          next = yield* this.parseNext(next);
      }
      atLineEnd() {
        let i = this.pos;
        let ch = this.buffer[i];
        while (ch === " " || ch === "	")
          ch = this.buffer[++i];
        if (!ch || ch === "#" || ch === "\n")
          return true;
        if (ch === "\r")
          return this.buffer[i + 1] === "\n";
        return false;
      }
      charAt(n2) {
        return this.buffer[this.pos + n2];
      }
      continueScalar(offset) {
        let ch = this.buffer[offset];
        if (this.indentNext > 0) {
          let indent = 0;
          while (ch === " ")
            ch = this.buffer[++indent + offset];
          if (ch === "\r") {
            const next = this.buffer[indent + offset + 1];
            if (next === "\n" || !next && !this.atEnd)
              return offset + indent + 1;
          }
          return ch === "\n" || indent >= this.indentNext || !ch && !this.atEnd ? offset + indent : -1;
        }
        if (ch === "-" || ch === ".") {
          const dt2 = this.buffer.substr(offset, 3);
          if ((dt2 === "---" || dt2 === "...") && isEmpty2(this.buffer[offset + 3]))
            return -1;
        }
        return offset;
      }
      getLine() {
        let end = this.lineEndPos;
        if (typeof end !== "number" || end !== -1 && end < this.pos) {
          end = this.buffer.indexOf("\n", this.pos);
          this.lineEndPos = end;
        }
        if (end === -1)
          return this.atEnd ? this.buffer.substring(this.pos) : null;
        if (this.buffer[end - 1] === "\r")
          end -= 1;
        return this.buffer.substring(this.pos, end);
      }
      hasChars(n2) {
        return this.pos + n2 <= this.buffer.length;
      }
      setNext(state) {
        this.buffer = this.buffer.substring(this.pos);
        this.pos = 0;
        this.lineEndPos = null;
        this.next = state;
        return null;
      }
      peek(n2) {
        return this.buffer.substr(this.pos, n2);
      }
      *parseNext(next) {
        switch (next) {
          case "stream":
            return yield* this.parseStream();
          case "line-start":
            return yield* this.parseLineStart();
          case "block-start":
            return yield* this.parseBlockStart();
          case "doc":
            return yield* this.parseDocument();
          case "flow":
            return yield* this.parseFlowCollection();
          case "quoted-scalar":
            return yield* this.parseQuotedScalar();
          case "block-scalar":
            return yield* this.parseBlockScalar();
          case "plain-scalar":
            return yield* this.parsePlainScalar();
        }
      }
      *parseStream() {
        let line = this.getLine();
        if (line === null)
          return this.setNext("stream");
        if (line[0] === cst.BOM) {
          yield* this.pushCount(1);
          line = line.substring(1);
        }
        if (line[0] === "%") {
          let dirEnd = line.length;
          let cs = line.indexOf("#");
          while (cs !== -1) {
            const ch = line[cs - 1];
            if (ch === " " || ch === "	") {
              dirEnd = cs - 1;
              break;
            } else {
              cs = line.indexOf("#", cs + 1);
            }
          }
          while (true) {
            const ch = line[dirEnd - 1];
            if (ch === " " || ch === "	")
              dirEnd -= 1;
            else
              break;
          }
          const n2 = (yield* this.pushCount(dirEnd)) + (yield* this.pushSpaces(true));
          yield* this.pushCount(line.length - n2);
          this.pushNewline();
          return "stream";
        }
        if (this.atLineEnd()) {
          const sp = yield* this.pushSpaces(true);
          yield* this.pushCount(line.length - sp);
          yield* this.pushNewline();
          return "stream";
        }
        yield cst.DOCUMENT;
        return yield* this.parseLineStart();
      }
      *parseLineStart() {
        const ch = this.charAt(0);
        if (!ch && !this.atEnd)
          return this.setNext("line-start");
        if (ch === "-" || ch === ".") {
          if (!this.atEnd && !this.hasChars(4))
            return this.setNext("line-start");
          const s = this.peek(3);
          if ((s === "---" || s === "...") && isEmpty2(this.charAt(3))) {
            yield* this.pushCount(3);
            this.indentValue = 0;
            this.indentNext = 0;
            return s === "---" ? "doc" : "stream";
          }
        }
        this.indentValue = yield* this.pushSpaces(false);
        if (this.indentNext > this.indentValue && !isEmpty2(this.charAt(1)))
          this.indentNext = this.indentValue;
        return yield* this.parseBlockStart();
      }
      *parseBlockStart() {
        const [ch0, ch1] = this.peek(2);
        if (!ch1 && !this.atEnd)
          return this.setNext("block-start");
        if ((ch0 === "-" || ch0 === "?" || ch0 === ":") && isEmpty2(ch1)) {
          const n2 = (yield* this.pushCount(1)) + (yield* this.pushSpaces(true));
          this.indentNext = this.indentValue + 1;
          this.indentValue += n2;
          return "block-start";
        }
        return "doc";
      }
      *parseDocument() {
        yield* this.pushSpaces(true);
        const line = this.getLine();
        if (line === null)
          return this.setNext("doc");
        let n2 = yield* this.pushIndicators();
        switch (line[n2]) {
          case "#":
            yield* this.pushCount(line.length - n2);
          // fallthrough
          case void 0:
            yield* this.pushNewline();
            return yield* this.parseLineStart();
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel = 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            return "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "doc";
          case '"':
          case "'":
            return yield* this.parseQuotedScalar();
          case "|":
          case ">":
            n2 += yield* this.parseBlockScalarHeader();
            n2 += yield* this.pushSpaces(true);
            yield* this.pushCount(line.length - n2);
            yield* this.pushNewline();
            return yield* this.parseBlockScalar();
          default:
            return yield* this.parsePlainScalar();
        }
      }
      *parseFlowCollection() {
        let nl, sp;
        let indent = -1;
        do {
          nl = yield* this.pushNewline();
          if (nl > 0) {
            sp = yield* this.pushSpaces(false);
            this.indentValue = indent = sp;
          } else {
            sp = 0;
          }
          sp += yield* this.pushSpaces(true);
        } while (nl + sp > 0);
        const line = this.getLine();
        if (line === null)
          return this.setNext("flow");
        if (indent !== -1 && indent < this.indentNext && line[0] !== "#" || indent === 0 && (line.startsWith("---") || line.startsWith("...")) && isEmpty2(line[3])) {
          const atFlowEndMarker = indent === this.indentNext - 1 && this.flowLevel === 1 && (line[0] === "]" || line[0] === "}");
          if (!atFlowEndMarker) {
            this.flowLevel = 0;
            yield cst.FLOW_END;
            return yield* this.parseLineStart();
          }
        }
        let n2 = 0;
        while (line[n2] === ",") {
          n2 += yield* this.pushCount(1);
          n2 += yield* this.pushSpaces(true);
          this.flowKey = false;
        }
        n2 += yield* this.pushIndicators();
        switch (line[n2]) {
          case void 0:
            return "flow";
          case "#":
            yield* this.pushCount(line.length - n2);
            return "flow";
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel += 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            this.flowKey = true;
            this.flowLevel -= 1;
            return this.flowLevel ? "flow" : "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "flow";
          case '"':
          case "'":
            this.flowKey = true;
            return yield* this.parseQuotedScalar();
          case ":": {
            const next = this.charAt(1);
            if (this.flowKey || isEmpty2(next) || next === ",") {
              this.flowKey = false;
              yield* this.pushCount(1);
              yield* this.pushSpaces(true);
              return "flow";
            }
          }
          // fallthrough
          default:
            this.flowKey = false;
            return yield* this.parsePlainScalar();
        }
      }
      *parseQuotedScalar() {
        const quote = this.charAt(0);
        let end = this.buffer.indexOf(quote, this.pos + 1);
        if (quote === "'") {
          while (end !== -1 && this.buffer[end + 1] === "'")
            end = this.buffer.indexOf("'", end + 2);
        } else {
          while (end !== -1) {
            let n2 = 0;
            while (this.buffer[end - 1 - n2] === "\\")
              n2 += 1;
            if (n2 % 2 === 0)
              break;
            end = this.buffer.indexOf('"', end + 1);
          }
        }
        const qb = this.buffer.substring(0, end);
        let nl = qb.indexOf("\n", this.pos);
        if (nl !== -1) {
          while (nl !== -1) {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = qb.indexOf("\n", cs);
          }
          if (nl !== -1) {
            end = nl - (qb[nl - 1] === "\r" ? 2 : 1);
          }
        }
        if (end === -1) {
          if (!this.atEnd)
            return this.setNext("quoted-scalar");
          end = this.buffer.length;
        }
        yield* this.pushToIndex(end + 1, false);
        return this.flowLevel ? "flow" : "doc";
      }
      *parseBlockScalarHeader() {
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        let i = this.pos;
        while (true) {
          const ch = this.buffer[++i];
          if (ch === "+")
            this.blockScalarKeep = true;
          else if (ch > "0" && ch <= "9")
            this.blockScalarIndent = Number(ch) - 1;
          else if (ch !== "-")
            break;
        }
        return yield* this.pushUntil((ch) => isEmpty2(ch) || ch === "#");
      }
      *parseBlockScalar() {
        let nl = this.pos - 1;
        let indent = 0;
        let ch;
        loop: for (let i2 = this.pos; ch = this.buffer[i2]; ++i2) {
          switch (ch) {
            case " ":
              indent += 1;
              break;
            case "\n":
              nl = i2;
              indent = 0;
              break;
            case "\r": {
              const next = this.buffer[i2 + 1];
              if (!next && !this.atEnd)
                return this.setNext("block-scalar");
              if (next === "\n")
                break;
            }
            // fallthrough
            default:
              break loop;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("block-scalar");
        if (indent >= this.indentNext) {
          if (this.blockScalarIndent === -1)
            this.indentNext = indent;
          else {
            this.indentNext = this.blockScalarIndent + (this.indentNext === 0 ? 1 : this.indentNext);
          }
          do {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = this.buffer.indexOf("\n", cs);
          } while (nl !== -1);
          if (nl === -1) {
            if (!this.atEnd)
              return this.setNext("block-scalar");
            nl = this.buffer.length;
          }
        }
        let i = nl + 1;
        ch = this.buffer[i];
        while (ch === " ")
          ch = this.buffer[++i];
        if (ch === "	") {
          while (ch === "	" || ch === " " || ch === "\r" || ch === "\n")
            ch = this.buffer[++i];
          nl = i - 1;
        } else if (!this.blockScalarKeep) {
          do {
            let i2 = nl - 1;
            let ch2 = this.buffer[i2];
            if (ch2 === "\r")
              ch2 = this.buffer[--i2];
            const lastChar = i2;
            while (ch2 === " ")
              ch2 = this.buffer[--i2];
            if (ch2 === "\n" && i2 >= this.pos && i2 + 1 + indent > lastChar)
              nl = i2;
            else
              break;
          } while (true);
        }
        yield cst.SCALAR;
        yield* this.pushToIndex(nl + 1, true);
        return yield* this.parseLineStart();
      }
      *parsePlainScalar() {
        const inFlow = this.flowLevel > 0;
        let end = this.pos - 1;
        let i = this.pos - 1;
        let ch;
        while (ch = this.buffer[++i]) {
          if (ch === ":") {
            const next = this.buffer[i + 1];
            if (isEmpty2(next) || inFlow && flowIndicatorChars.has(next))
              break;
            end = i;
          } else if (isEmpty2(ch)) {
            let next = this.buffer[i + 1];
            if (ch === "\r") {
              if (next === "\n") {
                i += 1;
                ch = "\n";
                next = this.buffer[i + 1];
              } else
                end = i;
            }
            if (next === "#" || inFlow && flowIndicatorChars.has(next))
              break;
            if (ch === "\n") {
              const cs = this.continueScalar(i + 1);
              if (cs === -1)
                break;
              i = Math.max(i, cs - 2);
            }
          } else {
            if (inFlow && flowIndicatorChars.has(ch))
              break;
            end = i;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("plain-scalar");
        yield cst.SCALAR;
        yield* this.pushToIndex(end + 1, true);
        return inFlow ? "flow" : "doc";
      }
      *pushCount(n2) {
        if (n2 > 0) {
          yield this.buffer.substr(this.pos, n2);
          this.pos += n2;
          return n2;
        }
        return 0;
      }
      *pushToIndex(i, allowEmpty) {
        const s = this.buffer.slice(this.pos, i);
        if (s) {
          yield s;
          this.pos += s.length;
          return s.length;
        } else if (allowEmpty)
          yield "";
        return 0;
      }
      *pushIndicators() {
        let n2 = 0;
        loop: while (true) {
          switch (this.charAt(0)) {
            case "!":
              n2 += yield* this.pushTag();
              n2 += yield* this.pushSpaces(true);
              continue loop;
            case "&":
              n2 += yield* this.pushUntil(isNotAnchorChar);
              n2 += yield* this.pushSpaces(true);
              continue loop;
            case "-":
            // this is an error
            case "?":
            // this is an error outside flow collections
            case ":": {
              const inFlow = this.flowLevel > 0;
              const ch1 = this.charAt(1);
              if (isEmpty2(ch1) || inFlow && flowIndicatorChars.has(ch1)) {
                if (!inFlow)
                  this.indentNext = this.indentValue + 1;
                else if (this.flowKey)
                  this.flowKey = false;
                n2 += yield* this.pushCount(1);
                n2 += yield* this.pushSpaces(true);
                continue loop;
              }
            }
          }
          break loop;
        }
        return n2;
      }
      *pushTag() {
        if (this.charAt(1) === "<") {
          let i = this.pos + 2;
          let ch = this.buffer[i];
          while (!isEmpty2(ch) && ch !== ">")
            ch = this.buffer[++i];
          return yield* this.pushToIndex(ch === ">" ? i + 1 : i, false);
        } else {
          let i = this.pos + 1;
          let ch = this.buffer[i];
          while (ch) {
            if (tagChars.has(ch))
              ch = this.buffer[++i];
            else if (ch === "%" && hexDigits.has(this.buffer[i + 1]) && hexDigits.has(this.buffer[i + 2])) {
              ch = this.buffer[i += 3];
            } else
              break;
          }
          return yield* this.pushToIndex(i, false);
        }
      }
      *pushNewline() {
        const ch = this.buffer[this.pos];
        if (ch === "\n")
          return yield* this.pushCount(1);
        else if (ch === "\r" && this.charAt(1) === "\n")
          return yield* this.pushCount(2);
        else
          return 0;
      }
      *pushSpaces(allowTabs) {
        let i = this.pos - 1;
        let ch;
        do {
          ch = this.buffer[++i];
        } while (ch === " " || allowTabs && ch === "	");
        const n2 = i - this.pos;
        if (n2 > 0) {
          yield this.buffer.substr(this.pos, n2);
          this.pos = i;
        }
        return n2;
      }
      *pushUntil(test2) {
        let i = this.pos;
        let ch = this.buffer[i];
        while (!test2(ch))
          ch = this.buffer[++i];
        return yield* this.pushToIndex(i, false);
      }
    };
    exports.Lexer = Lexer;
  }
});

// node_modules/yaml/dist/parse/line-counter.js
var require_line_counter = __commonJS({
  "node_modules/yaml/dist/parse/line-counter.js"(exports) {
    "use strict";
    var LineCounter = class {
      constructor() {
        this.lineStarts = [];
        this.addNewLine = (offset) => this.lineStarts.push(offset);
        this.linePos = (offset) => {
          let low = 0;
          let high = this.lineStarts.length;
          while (low < high) {
            const mid = low + high >> 1;
            if (this.lineStarts[mid] < offset)
              low = mid + 1;
            else
              high = mid;
          }
          if (this.lineStarts[low] === offset)
            return { line: low + 1, col: 1 };
          if (low === 0)
            return { line: 0, col: offset };
          const start = this.lineStarts[low - 1];
          return { line: low, col: offset - start + 1 };
        };
      }
    };
    exports.LineCounter = LineCounter;
  }
});

// node_modules/yaml/dist/parse/parser.js
var require_parser = __commonJS({
  "node_modules/yaml/dist/parse/parser.js"(exports) {
    "use strict";
    var node_process = __require("process");
    var cst = require_cst();
    var lexer = require_lexer();
    function includesToken(list2, type) {
      for (let i = 0; i < list2.length; ++i)
        if (list2[i].type === type)
          return true;
      return false;
    }
    function findNonEmptyIndex(list2) {
      for (let i = 0; i < list2.length; ++i) {
        switch (list2[i].type) {
          case "space":
          case "comment":
          case "newline":
            break;
          default:
            return i;
        }
      }
      return -1;
    }
    function isFlowToken(token) {
      switch (token?.type) {
        case "alias":
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "flow-collection":
          return true;
        default:
          return false;
      }
    }
    function getPrevProps(parent) {
      switch (parent.type) {
        case "document":
          return parent.start;
        case "block-map": {
          const it2 = parent.items[parent.items.length - 1];
          return it2.sep ?? it2.start;
        }
        case "block-seq":
          return parent.items[parent.items.length - 1].start;
        /* istanbul ignore next should not happen */
        default:
          return [];
      }
    }
    function getFirstKeyStartProps(prev) {
      if (prev.length === 0)
        return [];
      let i = prev.length;
      loop: while (--i >= 0) {
        switch (prev[i].type) {
          case "doc-start":
          case "explicit-key-ind":
          case "map-value-ind":
          case "seq-item-ind":
          case "newline":
            break loop;
        }
      }
      while (prev[++i]?.type === "space") {
      }
      return prev.splice(i, prev.length);
    }
    function arrayPushArray(target, source) {
      if (source.length < 1e5)
        Array.prototype.push.apply(target, source);
      else
        for (let i = 0; i < source.length; ++i)
          target.push(source[i]);
    }
    function fixFlowSeqItems(fc) {
      if (fc.start.type === "flow-seq-start") {
        for (const it2 of fc.items) {
          if (it2.sep && !it2.value && !includesToken(it2.start, "explicit-key-ind") && !includesToken(it2.sep, "map-value-ind")) {
            if (it2.key)
              it2.value = it2.key;
            delete it2.key;
            if (isFlowToken(it2.value)) {
              if (it2.value.end)
                arrayPushArray(it2.value.end, it2.sep);
              else
                it2.value.end = it2.sep;
            } else
              arrayPushArray(it2.start, it2.sep);
            delete it2.sep;
          }
        }
      }
    }
    var Parser = class {
      /**
       * @param onNewLine - If defined, called separately with the start position of
       *   each new line (in `parse()`, including the start of input).
       */
      constructor(onNewLine) {
        this.atNewLine = true;
        this.atScalar = false;
        this.indent = 0;
        this.offset = 0;
        this.onKeyLine = false;
        this.stack = [];
        this.source = "";
        this.type = "";
        this.lexer = new lexer.Lexer();
        this.onNewLine = onNewLine;
      }
      /**
       * Parse `source` as a YAML stream.
       * If `incomplete`, a part of the last line may be left as a buffer for the next call.
       *
       * Errors are not thrown, but yielded as `{ type: 'error', message }` tokens.
       *
       * @returns A generator of tokens representing each directive, document, and other structure.
       */
      *parse(source, incomplete = false) {
        if (this.onNewLine && this.offset === 0)
          this.onNewLine(0);
        for (const lexeme of this.lexer.lex(source, incomplete))
          yield* this.next(lexeme);
        if (!incomplete)
          yield* this.end();
      }
      /**
       * Advance the parser by the `source` of one lexical token.
       */
      *next(source) {
        this.source = source;
        if (node_process.env.LOG_TOKENS)
          console.log("|", cst.prettyToken(source));
        if (this.atScalar) {
          this.atScalar = false;
          yield* this.step();
          this.offset += source.length;
          return;
        }
        const type = cst.tokenType(source);
        if (!type) {
          const message = `Not a YAML token: ${source}`;
          yield* this.pop({ type: "error", offset: this.offset, message, source });
          this.offset += source.length;
        } else if (type === "scalar") {
          this.atNewLine = false;
          this.atScalar = true;
          this.type = "scalar";
        } else {
          this.type = type;
          yield* this.step();
          switch (type) {
            case "newline":
              this.atNewLine = true;
              this.indent = 0;
              if (this.onNewLine)
                this.onNewLine(this.offset + source.length);
              break;
            case "space":
              if (this.atNewLine && source[0] === " ")
                this.indent += source.length;
              break;
            case "explicit-key-ind":
            case "map-value-ind":
            case "seq-item-ind":
              if (this.atNewLine)
                this.indent += source.length;
              break;
            case "doc-mode":
            case "flow-error-end":
              return;
            default:
              this.atNewLine = false;
          }
          this.offset += source.length;
        }
      }
      /** Call at end of input to push out any remaining constructions */
      *end() {
        while (this.stack.length > 0)
          yield* this.pop();
      }
      get sourceToken() {
        const st2 = {
          type: this.type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
        return st2;
      }
      *step() {
        const top = this.peek(1);
        if (this.type === "doc-end" && top?.type !== "doc-end") {
          while (this.stack.length > 0)
            yield* this.pop();
          this.stack.push({
            type: "doc-end",
            offset: this.offset,
            source: this.source
          });
          return;
        }
        if (!top)
          return yield* this.stream();
        switch (top.type) {
          case "document":
            return yield* this.document(top);
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return yield* this.scalar(top);
          case "block-scalar":
            return yield* this.blockScalar(top);
          case "block-map":
            return yield* this.blockMap(top);
          case "block-seq":
            return yield* this.blockSequence(top);
          case "flow-collection":
            return yield* this.flowCollection(top);
          case "doc-end":
            return yield* this.documentEnd(top);
        }
        yield* this.pop();
      }
      peek(n2) {
        return this.stack[this.stack.length - n2];
      }
      *pop(error) {
        const token = error ?? this.stack.pop();
        if (!token) {
          const message = "Tried to pop an empty stack";
          yield { type: "error", offset: this.offset, source: "", message };
        } else if (this.stack.length === 0) {
          yield token;
        } else {
          const top = this.peek(1);
          if (token.type === "block-scalar") {
            token.indent = "indent" in top ? top.indent : 0;
          } else if (token.type === "flow-collection" && top.type === "document") {
            token.indent = 0;
          }
          if (token.type === "flow-collection")
            fixFlowSeqItems(token);
          switch (top.type) {
            case "document":
              top.value = token;
              break;
            case "block-scalar":
              top.props.push(token);
              break;
            case "block-map": {
              const it2 = top.items[top.items.length - 1];
              if (it2.value) {
                top.items.push({ start: [], key: token, sep: [] });
                this.onKeyLine = true;
                return;
              } else if (it2.sep) {
                it2.value = token;
              } else {
                Object.assign(it2, { key: token, sep: [] });
                this.onKeyLine = !it2.explicitKey;
                return;
              }
              break;
            }
            case "block-seq": {
              const it2 = top.items[top.items.length - 1];
              if (it2.value)
                top.items.push({ start: [], value: token });
              else
                it2.value = token;
              break;
            }
            case "flow-collection": {
              const it2 = top.items[top.items.length - 1];
              if (!it2 || it2.value)
                top.items.push({ start: [], key: token, sep: [] });
              else if (it2.sep)
                it2.value = token;
              else
                Object.assign(it2, { key: token, sep: [] });
              return;
            }
            /* istanbul ignore next should not happen */
            default:
              yield* this.pop();
              yield* this.pop(token);
          }
          if ((top.type === "document" || top.type === "block-map" || top.type === "block-seq") && (token.type === "block-map" || token.type === "block-seq")) {
            const last = token.items[token.items.length - 1];
            if (last && !last.sep && !last.value && last.start.length > 0 && findNonEmptyIndex(last.start) === -1 && (token.indent === 0 || last.start.every((st2) => st2.type !== "comment" || st2.indent < token.indent))) {
              if (top.type === "document")
                top.end = last.start;
              else
                top.items.push({ start: last.start });
              token.items.splice(-1, 1);
            }
          }
        }
      }
      *stream() {
        switch (this.type) {
          case "directive-line":
            yield { type: "directive", offset: this.offset, source: this.source };
            return;
          case "byte-order-mark":
          case "space":
          case "comment":
          case "newline":
            yield this.sourceToken;
            return;
          case "doc-mode":
          case "doc-start": {
            const doc = {
              type: "document",
              offset: this.offset,
              start: []
            };
            if (this.type === "doc-start")
              doc.start.push(this.sourceToken);
            this.stack.push(doc);
            return;
          }
        }
        yield {
          type: "error",
          offset: this.offset,
          message: `Unexpected ${this.type} token in YAML stream`,
          source: this.source
        };
      }
      *document(doc) {
        if (doc.value)
          return yield* this.lineEnd(doc);
        switch (this.type) {
          case "doc-start": {
            if (findNonEmptyIndex(doc.start) !== -1) {
              yield* this.pop();
              yield* this.step();
            } else
              doc.start.push(this.sourceToken);
            return;
          }
          case "anchor":
          case "tag":
          case "space":
          case "comment":
          case "newline":
            doc.start.push(this.sourceToken);
            return;
        }
        const bv = this.startBlockValue(doc);
        if (bv)
          this.stack.push(bv);
        else {
          yield {
            type: "error",
            offset: this.offset,
            message: `Unexpected ${this.type} token in YAML document`,
            source: this.source
          };
        }
      }
      *scalar(scalar) {
        if (this.type === "map-value-ind") {
          const prev = getPrevProps(this.peek(2));
          const start = getFirstKeyStartProps(prev);
          let sep5;
          if (scalar.end) {
            sep5 = scalar.end;
            sep5.push(this.sourceToken);
            delete scalar.end;
          } else
            sep5 = [this.sourceToken];
          const map = {
            type: "block-map",
            offset: scalar.offset,
            indent: scalar.indent,
            items: [{ start, key: scalar, sep: sep5 }]
          };
          this.onKeyLine = true;
          this.stack[this.stack.length - 1] = map;
        } else
          yield* this.lineEnd(scalar);
      }
      *blockScalar(scalar) {
        switch (this.type) {
          case "space":
          case "comment":
          case "newline":
            scalar.props.push(this.sourceToken);
            return;
          case "scalar":
            scalar.source = this.source;
            this.atNewLine = true;
            this.indent = 0;
            if (this.onNewLine) {
              let nl = this.source.indexOf("\n") + 1;
              while (nl !== 0) {
                this.onNewLine(this.offset + nl);
                nl = this.source.indexOf("\n", nl) + 1;
              }
            }
            yield* this.pop();
            break;
          /* istanbul ignore next should not happen */
          default:
            yield* this.pop();
            yield* this.step();
        }
      }
      *blockMap(map) {
        const it2 = map.items[map.items.length - 1];
        switch (this.type) {
          case "newline":
            this.onKeyLine = false;
            if (it2.value) {
              const end = "end" in it2.value ? it2.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                map.items.push({ start: [this.sourceToken] });
            } else if (it2.sep) {
              it2.sep.push(this.sourceToken);
            } else {
              it2.start.push(this.sourceToken);
            }
            return;
          case "space":
          case "comment":
            if (it2.value) {
              map.items.push({ start: [this.sourceToken] });
            } else if (it2.sep) {
              it2.sep.push(this.sourceToken);
            } else {
              if (this.atIndentedComment(it2.start, map.indent)) {
                const prev = map.items[map.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it2.start);
                  end.push(this.sourceToken);
                  map.items.pop();
                  return;
                }
              }
              it2.start.push(this.sourceToken);
            }
            return;
        }
        if (this.indent >= map.indent) {
          const atMapIndent = !this.onKeyLine && this.indent === map.indent;
          const atNextItem = atMapIndent && (it2.sep || it2.explicitKey) && this.type !== "seq-item-ind";
          let start = [];
          if (atNextItem && it2.sep && !it2.value) {
            const nl = [];
            for (let i = 0; i < it2.sep.length; ++i) {
              const st2 = it2.sep[i];
              switch (st2.type) {
                case "newline":
                  nl.push(i);
                  break;
                case "space":
                  break;
                case "comment":
                  if (st2.indent > map.indent)
                    nl.length = 0;
                  break;
                default:
                  nl.length = 0;
              }
            }
            if (nl.length >= 2)
              start = it2.sep.splice(nl[1]);
          }
          switch (this.type) {
            case "anchor":
            case "tag":
              if (atNextItem || it2.value) {
                start.push(this.sourceToken);
                map.items.push({ start });
                this.onKeyLine = true;
              } else if (it2.sep) {
                it2.sep.push(this.sourceToken);
              } else {
                it2.start.push(this.sourceToken);
              }
              return;
            case "explicit-key-ind":
              if (!it2.sep && !it2.explicitKey) {
                it2.start.push(this.sourceToken);
                it2.explicitKey = true;
              } else if (atNextItem || it2.value) {
                start.push(this.sourceToken);
                map.items.push({ start, explicitKey: true });
              } else {
                this.stack.push({
                  type: "block-map",
                  offset: this.offset,
                  indent: this.indent,
                  items: [{ start: [this.sourceToken], explicitKey: true }]
                });
              }
              this.onKeyLine = true;
              return;
            case "map-value-ind":
              if (it2.explicitKey) {
                if (!it2.sep) {
                  if (includesToken(it2.start, "newline")) {
                    Object.assign(it2, { key: null, sep: [this.sourceToken] });
                  } else {
                    const start2 = getFirstKeyStartProps(it2.start);
                    this.stack.push({
                      type: "block-map",
                      offset: this.offset,
                      indent: this.indent,
                      items: [{ start: start2, key: null, sep: [this.sourceToken] }]
                    });
                  }
                } else if (it2.value) {
                  map.items.push({ start: [], key: null, sep: [this.sourceToken] });
                } else if (includesToken(it2.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start, key: null, sep: [this.sourceToken] }]
                  });
                } else if (isFlowToken(it2.key) && !includesToken(it2.sep, "newline")) {
                  const start2 = getFirstKeyStartProps(it2.start);
                  const key = it2.key;
                  const sep5 = it2.sep;
                  sep5.push(this.sourceToken);
                  delete it2.key;
                  delete it2.sep;
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: start2, key, sep: sep5 }]
                  });
                } else if (start.length > 0) {
                  it2.sep = it2.sep.concat(start, this.sourceToken);
                } else {
                  it2.sep.push(this.sourceToken);
                }
              } else {
                if (!it2.sep) {
                  Object.assign(it2, { key: null, sep: [this.sourceToken] });
                } else if (it2.value || atNextItem) {
                  map.items.push({ start, key: null, sep: [this.sourceToken] });
                } else if (includesToken(it2.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: [], key: null, sep: [this.sourceToken] }]
                  });
                } else {
                  it2.sep.push(this.sourceToken);
                }
              }
              this.onKeyLine = true;
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs = this.flowScalar(this.type);
              if (atNextItem || it2.value) {
                map.items.push({ start, key: fs, sep: [] });
                this.onKeyLine = true;
              } else if (it2.sep) {
                this.stack.push(fs);
              } else {
                Object.assign(it2, { key: fs, sep: [] });
                this.onKeyLine = true;
              }
              return;
            }
            default: {
              const bv = this.startBlockValue(map);
              if (bv) {
                if (bv.type === "block-seq") {
                  if (!it2.explicitKey && it2.sep && !includesToken(it2.sep, "newline")) {
                    yield* this.pop({
                      type: "error",
                      offset: this.offset,
                      message: "Unexpected block-seq-ind on same line with key",
                      source: this.source
                    });
                    return;
                  }
                } else if (atMapIndent) {
                  map.items.push({ start });
                }
                this.stack.push(bv);
                return;
              }
            }
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *blockSequence(seq) {
        const it2 = seq.items[seq.items.length - 1];
        switch (this.type) {
          case "newline":
            if (it2.value) {
              const end = "end" in it2.value ? it2.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                seq.items.push({ start: [this.sourceToken] });
            } else
              it2.start.push(this.sourceToken);
            return;
          case "space":
          case "comment":
            if (it2.value)
              seq.items.push({ start: [this.sourceToken] });
            else {
              if (this.atIndentedComment(it2.start, seq.indent)) {
                const prev = seq.items[seq.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it2.start);
                  end.push(this.sourceToken);
                  seq.items.pop();
                  return;
                }
              }
              it2.start.push(this.sourceToken);
            }
            return;
          case "anchor":
          case "tag":
            if (it2.value || this.indent <= seq.indent)
              break;
            it2.start.push(this.sourceToken);
            return;
          case "seq-item-ind":
            if (this.indent !== seq.indent)
              break;
            if (it2.value || includesToken(it2.start, "seq-item-ind"))
              seq.items.push({ start: [this.sourceToken] });
            else
              it2.start.push(this.sourceToken);
            return;
        }
        if (this.indent > seq.indent) {
          const bv = this.startBlockValue(seq);
          if (bv) {
            this.stack.push(bv);
            return;
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *flowCollection(fc) {
        const it2 = fc.items[fc.items.length - 1];
        if (this.type === "flow-error-end") {
          let top;
          do {
            yield* this.pop();
            top = this.peek(1);
          } while (top?.type === "flow-collection");
        } else if (fc.end.length === 0) {
          switch (this.type) {
            case "comma":
            case "explicit-key-ind":
              if (!it2 || it2.sep)
                fc.items.push({ start: [this.sourceToken] });
              else
                it2.start.push(this.sourceToken);
              return;
            case "map-value-ind":
              if (!it2 || it2.value)
                fc.items.push({ start: [], key: null, sep: [this.sourceToken] });
              else if (it2.sep)
                it2.sep.push(this.sourceToken);
              else
                Object.assign(it2, { key: null, sep: [this.sourceToken] });
              return;
            case "space":
            case "comment":
            case "newline":
            case "anchor":
            case "tag":
              if (!it2 || it2.value)
                fc.items.push({ start: [this.sourceToken] });
              else if (it2.sep)
                it2.sep.push(this.sourceToken);
              else
                it2.start.push(this.sourceToken);
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs = this.flowScalar(this.type);
              if (!it2 || it2.value)
                fc.items.push({ start: [], key: fs, sep: [] });
              else if (it2.sep)
                this.stack.push(fs);
              else
                Object.assign(it2, { key: fs, sep: [] });
              return;
            }
            case "flow-map-end":
            case "flow-seq-end":
              fc.end.push(this.sourceToken);
              return;
          }
          const bv = this.startBlockValue(fc);
          if (bv)
            this.stack.push(bv);
          else {
            yield* this.pop();
            yield* this.step();
          }
        } else {
          const parent = this.peek(2);
          if (parent.type === "block-map" && (this.type === "map-value-ind" && parent.indent === fc.indent || this.type === "newline" && !parent.items[parent.items.length - 1].sep)) {
            yield* this.pop();
            yield* this.step();
          } else if (this.type === "map-value-ind" && parent.type !== "flow-collection") {
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            fixFlowSeqItems(fc);
            const sep5 = fc.end.splice(1, fc.end.length);
            sep5.push(this.sourceToken);
            const map = {
              type: "block-map",
              offset: fc.offset,
              indent: fc.indent,
              items: [{ start, key: fc, sep: sep5 }]
            };
            this.onKeyLine = true;
            this.stack[this.stack.length - 1] = map;
          } else {
            yield* this.lineEnd(fc);
          }
        }
      }
      flowScalar(type) {
        if (this.onNewLine) {
          let nl = this.source.indexOf("\n") + 1;
          while (nl !== 0) {
            this.onNewLine(this.offset + nl);
            nl = this.source.indexOf("\n", nl) + 1;
          }
        }
        return {
          type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
      }
      startBlockValue(parent) {
        switch (this.type) {
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return this.flowScalar(this.type);
          case "block-scalar-header":
            return {
              type: "block-scalar",
              offset: this.offset,
              indent: this.indent,
              props: [this.sourceToken],
              source: ""
            };
          case "flow-map-start":
          case "flow-seq-start":
            return {
              type: "flow-collection",
              offset: this.offset,
              indent: this.indent,
              start: this.sourceToken,
              items: [],
              end: []
            };
          case "seq-item-ind":
            return {
              type: "block-seq",
              offset: this.offset,
              indent: this.indent,
              items: [{ start: [this.sourceToken] }]
            };
          case "explicit-key-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            start.push(this.sourceToken);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, explicitKey: true }]
            };
          }
          case "map-value-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, key: null, sep: [this.sourceToken] }]
            };
          }
        }
        return null;
      }
      atIndentedComment(start, indent) {
        if (this.type !== "comment")
          return false;
        if (this.indent <= indent)
          return false;
        return start.every((st2) => st2.type === "newline" || st2.type === "space");
      }
      *documentEnd(docEnd) {
        if (this.type !== "doc-mode") {
          if (docEnd.end)
            docEnd.end.push(this.sourceToken);
          else
            docEnd.end = [this.sourceToken];
          if (this.type === "newline")
            yield* this.pop();
        }
      }
      *lineEnd(token) {
        switch (this.type) {
          case "comma":
          case "doc-start":
          case "doc-end":
          case "flow-seq-end":
          case "flow-map-end":
          case "map-value-ind":
            yield* this.pop();
            yield* this.step();
            break;
          case "newline":
            this.onKeyLine = false;
          // fallthrough
          case "space":
          case "comment":
          default:
            if (token.end)
              token.end.push(this.sourceToken);
            else
              token.end = [this.sourceToken];
            if (this.type === "newline")
              yield* this.pop();
        }
      }
    };
    exports.Parser = Parser;
  }
});

// node_modules/yaml/dist/public-api.js
var require_public_api = __commonJS({
  "node_modules/yaml/dist/public-api.js"(exports) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var errors = require_errors();
    var log = require_log();
    var identity = require_identity();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    function parseOptions(options) {
      const prettyErrors = options.prettyErrors !== false;
      const lineCounter$1 = options.lineCounter || prettyErrors && new lineCounter.LineCounter() || null;
      return { lineCounter: lineCounter$1, prettyErrors };
    }
    function parseAllDocuments(source, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      const docs = Array.from(composer$1.compose(parser$1.parse(source)));
      if (prettyErrors && lineCounter2)
        for (const doc of docs) {
          doc.errors.forEach(errors.prettifyError(source, lineCounter2));
          doc.warnings.forEach(errors.prettifyError(source, lineCounter2));
        }
      if (docs.length > 0)
        return docs;
      return Object.assign([], { empty: true }, composer$1.streamInfo());
    }
    function parseDocument(source, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      let doc = null;
      for (const _doc of composer$1.compose(parser$1.parse(source), true, source.length)) {
        if (!doc)
          doc = _doc;
        else if (doc.options.logLevel !== "silent") {
          doc.errors.push(new errors.YAMLParseError(_doc.range.slice(0, 2), "MULTIPLE_DOCS", "Source contains multiple documents; please use YAML.parseAllDocuments()"));
          break;
        }
      }
      if (prettyErrors && lineCounter2) {
        doc.errors.forEach(errors.prettifyError(source, lineCounter2));
        doc.warnings.forEach(errors.prettifyError(source, lineCounter2));
      }
      return doc;
    }
    function parse2(src, reviver, options) {
      let _reviver = void 0;
      if (typeof reviver === "function") {
        _reviver = reviver;
      } else if (options === void 0 && reviver && typeof reviver === "object") {
        options = reviver;
      }
      const doc = parseDocument(src, options);
      if (!doc)
        return null;
      doc.warnings.forEach((warning) => log.warn(doc.options.logLevel, warning));
      if (doc.errors.length > 0) {
        if (doc.options.logLevel !== "silent")
          throw doc.errors[0];
        else
          doc.errors = [];
      }
      return doc.toJS(Object.assign({ reviver: _reviver }, options));
    }
    function stringify(value, replacer, options) {
      let _replacer = null;
      if (typeof replacer === "function" || Array.isArray(replacer)) {
        _replacer = replacer;
      } else if (options === void 0 && replacer) {
        options = replacer;
      }
      if (typeof options === "string")
        options = options.length;
      if (typeof options === "number") {
        const indent = Math.round(options);
        options = indent < 1 ? void 0 : indent > 8 ? { indent: 8 } : { indent };
      }
      if (value === void 0) {
        const { keepUndefined } = options ?? replacer ?? {};
        if (!keepUndefined)
          return void 0;
      }
      if (identity.isDocument(value) && !_replacer)
        return value.toString(options);
      return new Document.Document(value, _replacer, options).toString(options);
    }
    exports.parse = parse2;
    exports.parseAllDocuments = parseAllDocuments;
    exports.parseDocument = parseDocument;
    exports.stringify = stringify;
  }
});

// node_modules/yaml/dist/index.js
var require_dist = __commonJS({
  "node_modules/yaml/dist/index.js"(exports) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var Schema = require_Schema();
    var errors = require_errors();
    var Alias = require_Alias();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var cst = require_cst();
    var lexer = require_lexer();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    var publicApi = require_public_api();
    var visit = require_visit();
    exports.Composer = composer.Composer;
    exports.Document = Document.Document;
    exports.Schema = Schema.Schema;
    exports.YAMLError = errors.YAMLError;
    exports.YAMLParseError = errors.YAMLParseError;
    exports.YAMLWarning = errors.YAMLWarning;
    exports.Alias = Alias.Alias;
    exports.isAlias = identity.isAlias;
    exports.isCollection = identity.isCollection;
    exports.isDocument = identity.isDocument;
    exports.isMap = identity.isMap;
    exports.isNode = identity.isNode;
    exports.isPair = identity.isPair;
    exports.isScalar = identity.isScalar;
    exports.isSeq = identity.isSeq;
    exports.Pair = Pair.Pair;
    exports.Scalar = Scalar.Scalar;
    exports.YAMLMap = YAMLMap.YAMLMap;
    exports.YAMLSeq = YAMLSeq.YAMLSeq;
    exports.CST = cst;
    exports.Lexer = lexer.Lexer;
    exports.LineCounter = lineCounter.LineCounter;
    exports.Parser = parser.Parser;
    exports.parse = publicApi.parse;
    exports.parseAllDocuments = publicApi.parseAllDocuments;
    exports.parseDocument = publicApi.parseDocument;
    exports.stringify = publicApi.stringify;
    exports.visit = visit.visit;
    exports.visitAsync = visit.visitAsync;
  }
});

// src/tui.ts
import { decodeKey } from "@oh-my-pi/pi-tui/driver/input/keys";
import { terminalCapabilities, writeTerminalSequence } from "@oh-my-pi/pi-tui/driver/session";
import { highlightCode as hostHighlightCode } from "@oh-my-pi/pi-tui/text/highlight";
import { renderMarkdown } from "@oh-my-pi/pi-tui/text/markdown/render";
import { sliceColumns, truncate, visibleWidth, wrap } from "@oh-my-pi/pi-tui/text/width";
import { Highlighter, renderSpans } from "@oh-my-pi/pi-tui/text/highlight";
function keyOf(data) {
  return decodeKey(data, { kitty: terminalCapabilities().kittyKeyboard, backspaceIsCtrl: false });
}
function matchesKey(data, id) {
  const key = keyOf(data);
  return key !== null && key.id === id;
}
function isKeyRelease(data) {
  return keyOf(data)?.kind === "release";
}
var EMACS_MOTION = {
  "ctrl+p": "up",
  "ctrl+n": "down",
  "ctrl+b": "left",
  "ctrl+f": "right",
  "alt+v": "pageUp",
  "ctrl+v": "pageDown",
  // Kitty reports M-< / M-> as their unshifted keys (US layout: , and .).
  "alt+<": "home",
  "alt+shift+,": "home",
  "alt+>": "end",
  "alt+shift+.": "end"
};
function motionId(id) {
  return Object.hasOwn(EMACS_MOTION, id) ? EMACS_MOTION[id] : id;
}
function isViewChord(id) {
  return Object.hasOwn(EMACS_MOTION, id) || id === "tab" || id === "ctrl+s" || id === "ctrl+r" || id === "ctrl+g";
}
function truncateToWidth(text2, width, ellipsis = "\u2026", pad = false) {
  return truncate(text2, width, ellipsis, pad);
}
function sliceByColumn(line, start, length) {
  return sliceColumns(line, start, start + Math.max(0, length));
}
function wrapTextWithAnsi(text2, width) {
  return wrap(text2, width);
}
function markdownLines(source, width, theme) {
  return renderMarkdown(source, Math.max(1, width), { theme });
}
function highlightCode(code2, language, theme) {
  return hostHighlightCode(code2, language, theme);
}

// src/paths.ts
import { existsSync, opendirSync, statSync } from "node:fs";
import { opendir, stat } from "node:fs/promises";
import { homedir } from "node:os";
import * as path from "node:path";
var MAX_COMPLETIONS = 500;
var MAX_LIST_ENTRIES = 1e4;
function parseArg(raw) {
  const s = raw.replace(/^\s+/, "");
  let logical = "";
  let quote = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote === "'") {
      if (c === "'") quote = null;
      else logical += c;
    } else if (quote === '"') {
      if (c === "\\" && (s[i + 1] === '"' || s[i + 1] === "\\")) logical += s[++i];
      else if (c === '"') quote = null;
      else logical += c;
    } else if (c === '"' || c === "'") {
      quote = c;
    } else {
      logical += c;
    }
  }
  return { logical, flag: s.startsWith("-"), url: /^[\w+.-]+:\/\//.test(logical) };
}
function expandHome(value) {
  if (value === "~") return homedir();
  return value.startsWith("~/") || path.sep === "\\" && value.startsWith("~\\") ? path.join(homedir(), value.slice(2)) : value;
}
function pathArgument(args) {
  const { logical, flag, url } = parseArg(args);
  if (logical === "") throw new Error("no path given");
  if (flag) throw new Error(`flags are not supported: ${args.trim()}`);
  if (url) throw new Error(`URLs are not supported: ${args.trim()}`);
  return logical;
}
function resolvePath(args, cwd) {
  return path.resolve(cwd, expandHome(pathArgument(args)));
}
function splitLocation(value) {
  const suffix = /(?::(\d+)(?:[:-]\d+)?|#L(\d+)(?:-L\d+)?)$/.exec(value);
  if (!suffix?.index) return { path: value };
  const line = Number(suffix[1] ?? suffix[2]);
  return Number.isSafeInteger(line) && line > 0 ? { path: value.slice(0, suffix.index), line } : { path: value };
}
function serializeLocation(file, from, to = from) {
  const range = splitLocation(file).line === void 0 ? `:${from}${to > from ? `-${to}` : ""}` : `#L${from}${to > from ? `-L${to}` : ""}`;
  return serializeValue(file) + range;
}
function referenceTo(file, cwd, from, to) {
  const local = path.relative(cwd, file);
  const outside = !local || local === ".." || local.startsWith(`..${path.sep}`) || path.isAbsolute(local);
  const shown = outside ? file : local.startsWith("~") ? `./${local}` : local;
  if (/[\x00-\x1f\x7f-\x9f]/.test(shown)) return void 0;
  return from === void 0 ? serializeValue(shown) : serializeLocation(shown, from, to);
}
function resolveTarget(args, cwd) {
  const logical = pathArgument(args);
  const literal = path.resolve(cwd, expandHome(logical));
  const { path: base, line } = splitLocation(logical);
  if (line === void 0 || existsSync(literal)) return { path: literal };
  const target = path.resolve(cwd, expandHome(base));
  return existsSync(target) ? { path: target, line } : { path: literal };
}
function byDirThenName(a, b) {
  if (a.directory !== b.directory) return a.directory ? -1 : 1;
  return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
}
function completePath(args, cwd) {
  const { logical, flag, url } = parseArg(args);
  if (flag || url) return null;
  const tilde = logical === "~" || logical.startsWith("~/") || path.sep === "\\" && logical.startsWith("~\\");
  const sep5 = Math.max(logical.lastIndexOf("/"), path.sep === "\\" ? logical.lastIndexOf("\\") : -1);
  let dirLogical;
  let base;
  if (tilde && sep5 <= 1) {
    dirLogical = "~";
    base = sep5 === -1 ? "" : logical.slice(2);
  } else if (sep5 === -1) {
    dirLogical = path.sep === "\\" && /^[A-Za-z]:/.test(logical) ? logical.slice(0, 2) : "";
    base = logical.slice(dirLogical.length);
  } else {
    dirLogical = logical.slice(0, sep5 + 1);
    base = logical.slice(sep5 + 1);
  }
  const dirAbs = path.resolve(cwd, expandHome(dirLogical));
  let dirents = [];
  try {
    const directory = opendirSync(dirAbs);
    try {
      for (let i = 0; i < MAX_LIST_ENTRIES; i++) {
        const entry = directory.readSync();
        if (!entry) break;
        dirents.push(entry);
      }
    } finally {
      directory.closeSync();
    }
  } catch {
    return null;
  }
  const showHidden = base.startsWith(".");
  const foldedBase = base.toLowerCase();
  const head = sep5 === -1 ? tilde ? "~/" : dirLogical : logical.slice(0, sep5 + 1);
  const rows = [];
  for (const d of dirents) {
    if (/[\x00-\x1f\x7f-\x9f]/.test(d.name)) continue;
    if (!d.name.toLowerCase().startsWith(foldedBase)) continue;
    if (!showHidden && d.name.startsWith(".")) continue;
    let directory = d.isDirectory();
    if (!directory && d.isSymbolicLink()) {
      try {
        directory = statSync(path.join(dirAbs, d.name)).isDirectory();
      } catch {
      }
    }
    rows.push({ name: d.name, directory });
  }
  if (rows.length === 0) return null;
  rows.sort(byDirThenName);
  if (rows.length > MAX_COMPLETIONS) rows.length = MAX_COMPLETIONS;
  return rows.map(({ name, directory }) => ({
    value: serializeValue(!head && !tilde && name === "~" ? "./~" : head + name, directory),
    label: name + (directory ? "/" : "")
  }));
}
function serializeValue(full, directory = false) {
  const withSep = directory && !full.endsWith("/") && !(path.sep === "\\" && full.endsWith("\\")) ? `${full}/` : full;
  if (!/[\s"']/.test(withSep) && !withSep.startsWith("-")) return withSep;
  return `"${withSep.replace(/[\\"]/g, "\\$&")}${directory ? "" : '"'}`;
}
async function listDirectory(dirPath) {
  const rows = [];
  for await (const entry of await opendir(dirPath)) {
    const full = path.join(dirPath, entry.name);
    const directory = entry.isDirectory() || entry.isSymbolicLink() && await stat(full).then((info) => info.isDirectory(), () => false);
    rows.push({ name: entry.name, path: full, directory });
    if (rows.length >= MAX_LIST_ENTRIES) break;
  }
  rows.sort(byDirThenName);
  return rows;
}

// src/documents.ts
import { constants } from "node:fs";
import { open } from "node:fs/promises";
import { dirname, extname, resolve as resolve2 } from "node:path";
import { fileURLToPath as fileURLToPath2, pathToFileURL } from "node:url";
import { execFile } from "node:child_process";
import { stripVTControlCharacters } from "node:util";
import { renderPdfPage } from "@oh-my-pi/pi-natives";

// node_modules/marked/lib/marked.esm.js
function I() {
  return { async: false, breaks: false, extensions: null, gfm: true, hooks: null, pedantic: false, renderer: null, silent: false, tokenizer: null, walkTokens: null };
}
var y = I();
function W(l3) {
  y = l3;
}
var A = { exec: () => null };
function C(l3) {
  let e = [];
  return (t) => {
    let n2 = Math.max(0, Math.min(3, t - 1)), s = e[n2];
    return s || (s = l3(n2), e[n2] = s), s;
  };
}
function h(l3, e = "") {
  let t = typeof l3 == "string" ? l3 : l3.source, n2 = { replace: (s, r) => {
    let o = typeof r == "string" ? r : r.source;
    return o = o.replace(x.caret, "$1"), t = t.replace(s, o), n2;
  }, getRegex: () => new RegExp(t, e) };
  return n2;
}
var _e = ((l3 = "") => {
  try {
    return !!new RegExp("(?<=1)(?<!1)" + l3);
  } catch {
    return false;
  }
})();
var x = { codeRemoveIndent: /^(?: {0,3}\t| {1,4})/gm, outputLinkReplace: /\\([\[\]])/g, indentCodeCompensation: /^(\s+)(?:```)/, beginningSpace: /^\s+/, endingHash: /#$/, startingSpaceChar: /^ /, endingSpaceChar: / $/, endingSpaceTabChar: /[ \t]$/, nonSpaceChar: /[^ ]/, newLineCharGlobal: /\n/g, tabCharGlobal: /\t/g, leadingSpaceTab: /^[ \t]+/, multipleSpaceGlobal: /\s+/g, blankLine: /^[ \t]*$/, doubleBlankLine: /\n[ \t]*\n[ \t]*$/, blockquoteStart: /^ {0,3}>/, blockquoteSetextReplace: /\n {0,3}((?:=+|-+) *)(?=\n|$)/g, blockquoteSetextReplace2: /^ {0,3}>[ \t]?/gm, listReplaceNesting: /^ {1,4}(?=( {4})*[^ ])/g, listIsTask: /^\[[ xX]\] +\S/, listReplaceTask: /^\[[ xX]\] +/, listTaskCheckbox: /\[[ xX]\]/, anyLine: /\n.*\n/, hrefBrackets: /^<(.*)>$/, tableDelimiter: /[:|]/, tableAlignChars: /^\||\| *$/g, tableRowBlankLine: /\n[ \t]*$/, tableAlignRight: /^ *-+: *$/, tableAlignCenter: /^ *:-+: *$/, tableAlignLeft: /^ *:-+ *$/, startATag: /^<a /i, endATag: /^<\/a>/i, startPreScriptTag: /^<(pre|code|kbd|script)(\s|>)/i, endPreScriptTag: /^<\/(pre|code|kbd|script)(\s|>)/i, startAngleBracket: /^</, endAngleBracket: />$/, pedanticHrefTitle: /^([^'"]*[^\s])\s+(['"])(.*)\2/, unicodeAlphaNumeric: /[\p{L}\p{N}]/u, numericCharacterReference: /&#(?:(\d{1,7})|[Xx]([A-Fa-f0-9]{1,6}));/g, escapeTest: /[&<>"']/, escapeReplace: /[&<>"']/g, escapeTestNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/, escapeReplaceNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g, caret: /(^|[^\[])\^/g, percentDecode: /%25/g, findPipe: /\|/g, splitPipe: / \|/, slashPipe: /\\\|/g, carriageReturn: /\r\n|\r/g, spaceLine: /^ +$/gm, notSpaceStart: /^\S*/, endingNewline: /\n$/, listItemRegex: (l3) => new RegExp(`^( {0,3}${l3})((?:[	 ][^\\n]*)?(?:\\n|$))`), nextBulletRegex: C((l3) => new RegExp(`^ {0,${l3}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`)), hrRegex: C((l3) => new RegExp(`^ {0,${l3}}((?:-[ 	]*){3,}|(?:_[ 	]*){3,}|(?:\\*[ 	]*){3,})(?:\\n+|$)`)), fencesBeginRegex: C((l3) => new RegExp(`^ {0,${l3}}(?:\`\`\`|~~~)`)), headingBeginRegex: C((l3) => new RegExp(`^ {0,${l3}}#`)), htmlBeginRegex: C((l3) => new RegExp(`^ {0,${l3}}(?:</?(?:${N})(?: +|$|/?>)|<(?:script|pre|style|textarea|!--))`, "i")), blockquoteBeginRegex: C((l3) => new RegExp(`^ {0,${l3}}>`)) };
var $e = /^(?:[ \t]*(?:\n|$))+/;
var Le = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/;
var ze = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/;
var G = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/;
var Ae = /^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/;
var J = / {0,3}(?:[*+-]|\d{1,9}[.)])/;
var ce = /^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |fences|blockquote|heading|hr|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/;
var he = h(ce).replace(/bull/g, J).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}(?:\s|$)/).replace(/hr/g, / {0,3}(?:(?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/\|table/g, "").getRegex();
var Ee = h(ce).replace(/bull/g, J).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}(?:\s|$)/).replace(/hr/g, / {0,3}(?:(?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/table/g, / {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex();
var V = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table|[ \t]+\n)[^\n]+)*)/;
var Me = /^[^\n]+/;
var Y = /(?!\s*\])(?:\\[\s\S]|[^\[\]\\])+/;
var Ie = h(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", Y).replace("title", /(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex();
var Ce = h(/^(bull)([ \t][^\n]*?)?(?:\n|$)/).replace(/bull/g, J).getRegex();
var N = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul";
var ee = /<!--(?:-?>|[\s\S]*?(?:-->|$))/;
var Be = h("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n*|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>[^\\n]*\\n*|$)|<![A-Z][\\s\\S]*?(?:>[^\\n]*\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>[^\\n]*\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][a-z0-9-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][a-z0-9-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))", "i").replace("comment", ee).replace("tag", N).replace("attribute", / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex();
var de = (l3) => h(V).replace("hr", G).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("|table", "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list", l3).replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", N).getRegex();
var De = de(/ {0,3}(?:[*+-]|1[.)])[ \t]+[^ \t\n]/);
var qe = de(/ {0,3}(?:[*+-]|\d{1,9}[.)])(?:[ \t]|\n|$)/);
var ve = h(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph", qe).getRegex();
var te = { blockquote: ve, code: Le, def: Ie, fences: ze, heading: Ae, hr: G, html: Be, lheading: he, list: Ce, newline: $e, paragraph: De, table: A, text: Me };
var le = h("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr", G).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list", " {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", N).getRegex();
var Ze = { ...te, lheading: Ee, table: le, paragraph: h(V).replace("hr", G).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("table", le).replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list", " {0,3}(?:[*+-]|1[.)])[ \\t]+[^ \\t\\n]").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", N).getRegex() };
var He = { ...te, html: h(`^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`).replace("comment", ee).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(), def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/, heading: /^(#{1,6})(.*)(?:\n+|$)/, fences: A, lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/, paragraph: h(V).replace("hr", G).replace("heading", ` *#{1,6} *[^
]`).replace("lheading", he).replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("|tag", "").getRegex() };
var Ge = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/;
var Ne = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/;
var ke = /^( {2,}|\\)\n(?!\s*$)[ \t]*/;
var Qe = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/;
var $ = /[\p{P}\p{S}]/u;
var B = /[\s\p{P}\p{S}]/u;
var Q = /[^\s\p{P}\p{S}]/u;
var je = h(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, B).getRegex();
var Fe = /[\p{Pi}\p{Ps}"']/u;
var ge = /(?!~)[\p{P}\p{S}]/u;
var Ue = /(?!~)[\s\p{P}\p{S}]/u;
var Ke = /(?:[^\s\p{P}\p{S}]|~)/u;
var We = h(/link|precode-code|html/, "g").replace("link", /\[(?:[^\[\]`]|(?<a>`+)[^`]+\k<a>(?!`))*?\]\((?:\\[\s\S]|[^\\\(\)]|\((?:\\[\s\S]|[^\\\(\)])*\))*\)/).replace("precode-", _e ? "(?<!`)()" : "(^^|[^`])").replace("code", /(?<b>`+)[^`]+\k<b>(?!`)/).replace("html", /<(?! )[^<>]*?>/).getRegex();
var fe = /^(?:\*+(?:((?!\*)punct)|([^\s*]))?)|^_+(?:((?!_)punct)|([^\s_]))?/;
var Xe = h(fe, "u").replace(/punct/g, $).getRegex();
var Je = h(fe, "u").replace(/punct/g, ge).getRegex();
var Ve = /^(?:\*+(?:((?!\*)(?!openQuote)punct)|([^\s*]))?)|^_+(?:((?!_)(?!openQuote)punct)|([^\s_]))?/;
var Ye = h(Ve, "u").replace(/openQuote/g, Fe).replace(/punct/g, $).getRegex();
var me = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)";
var et = h(me, "gu").replace(/notPunctSpace/g, Q).replace(/punctSpace/g, B).replace(/punct/g, $).getRegex();
var tt = h(me, "gu").replace(/notPunctSpace/g, Ke).replace(/punctSpace/g, Ue).replace(/punct/g, ge).getRegex();
var nt = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)[\\s](\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|(?:(?!\\*)punct|notPunctSpace)(\\*+)(?!\\*)(?=notPunctSpace)";
var rt = h(nt, "gu").replace(/notPunctSpace/g, Q).replace(/punctSpace/g, B).replace(/punct/g, $).getRegex();
var st = h("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)", "gu").replace(/notPunctSpace/g, Q).replace(/punctSpace/g, B).replace(/punct/g, $).getRegex();
var it = "^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)[\\s](_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)|(?:(?!_)punct|notPunctSpace)(_+)(?!_)(?=notPunctSpace)";
var ot = h(it, "gu").replace(/notPunctSpace/g, Q).replace(/punctSpace/g, B).replace(/punct/g, $).getRegex();
var at = h(/^~~?(?:((?!~)punct)|[^\s~])/, "u").replace(/punct/g, $).getRegex();
var lt = "^[^~]+(?=[^~])|(?!~)punct(~~?)(?=[\\s]|$)|notPunctSpace(~~?)(?!~)(?=punctSpace|$)|(?!~)punctSpace(~~?)(?=notPunctSpace)|[\\s](~~?)(?!~)(?=punct)|(?!~)punct(~~?)(?!~)(?=punct)|notPunctSpace(~~?)(?=notPunctSpace)";
var ut = h(lt, "gu").replace(/notPunctSpace/g, Q).replace(/punctSpace/g, B).replace(/punct/g, $).getRegex();
var pt = h(/\\(punct)/, "gu").replace(/punct/g, $).getRegex();
var ct = h(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex();
var ht = h(ee).replace("(?:-->|$)", "-->").getRegex();
var dt = h("^comment|^</[a-zA-Z][a-zA-Z0-9-]*\\s*>|^<[a-zA-Z][a-zA-Z0-9-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment", ht).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex();
var xe = /\[(?:\\[\s\S]|[^\[\]\\])*\]/;
var U = h(/(?:\[(?:brackets|\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+(?!`)[^`]*?`+(?!`)|``+(?=\])|[^\[\]\\`])*?/).replace("brackets", xe).getRegex();
var kt = h(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]+(?:\n[ \t]*)?|\n[ \t]*)(title))?\s*\)/).replace("label", U).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]+|(?=\))/).replace("title", /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex();
var gt = h(/^!?\[(label)\]\[(ref)\]/).replace("label", U).replace("ref", Y).getRegex();
var ft = h(/^!?\[(ref)\](?:\[\])?/).replace("ref", Y).getRegex();
var ue = /(?!\s*\])(?:\\[\s\S]|[^\[\]\\]){1,999}/;
var mt = h(/(?:[^\[\]\\`]*(?:\[(?:brackets|\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+(?!`)[^`]*?`+(?!`)|``+(?=\]))){0,999}?[^\[\]\\`]*?/).replace("brackets", xe).getRegex();
var xt = h("reflink|nolink(?!\\()", "g").replace("reflink", h(/^!?\[(label)\]\[(ref)\]/).replace("label", mt).replace("ref", ue).getRegex()).replace("nolink", h(/^!?\[(ref)\](?:\[\])?/).replace("ref", ue).getRegex()).getRegex();
var pe = /[hH][tT][tT][pP][sS]?|[fF][tT][pP]/;
var bt = /[A-Za-z0-9._+-]+@[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![\w-])/;
var Rt = h(/(?:mailto:email|xmpp:email(?:\/[A-Za-z0-9@.]+)?)/).replace(/email/g, bt).getRegex();
var ne = { _backpedal: A, anyPunctuation: pt, autolink: ct, blockSkip: We, br: ke, code: Ne, del: A, delLDelim: A, delRDelim: A, emStrongLDelim: Xe, emStrongRDelimAst: et, emStrongRDelimUnd: st, escape: Ge, link: kt, nolink: ft, punctuation: je, reflink: gt, reflinkSearch: xt, tag: dt, text: Qe, url: A };
var Tt = { ...ne, emStrongLDelim: Ye, emStrongRDelimAst: rt, emStrongRDelimUnd: ot, link: h(/^!?\[(label)\]\((.*?)\)/).replace("label", U).getRegex(), reflink: h(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", U).getRegex() };
var X = { ...ne, emStrongRDelimAst: tt, emStrongLDelim: Je, delLDelim: at, delRDelim: ut, url: h(/^emailProtocol|^((?:protocol):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/).replace("emailProtocol", Rt).replace("protocol", pe).replace("email", /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![\w-])/).getRegex(), _backpedal: /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/, del: /^(~~?)(?=[^\s~])((?:\\[\s\S]|[^\\])*?(?:\\[\s\S]|[^\s~\\]))\1(?=[^~]|$)/, text: h(/^(?:[^a-zA-Z0-9](?=emailProtocol)|(`+|~+|[^`~])(?:(?=[`~])|(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|protocol:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9](?=emailProtocol)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@))))/).replace("protocol", pe).replace(/emailProtocol/g, /(?:mailto|xmpp):/).getRegex() };
var Ot = { ...X, br: h(ke).replace("{2,}", "*").getRegex(), text: h(X.text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex() };
var j = { normal: te, gfm: Ze, pedantic: He };
var D = { normal: ne, gfm: X, breaks: Ot, pedantic: Tt };
var wt = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
var be = (l3) => wt[l3];
function O(l3, e) {
  if (e) {
    if (x.escapeTest.test(l3)) return l3.replace(x.escapeReplace, be);
  } else if (x.escapeTestNoEncode.test(l3)) return l3.replace(x.escapeReplaceNoEncode, be);
  return l3;
}
function Re(l3) {
  return l3.replace(x.numericCharacterReference, (e, t, n2) => {
    let s = t === void 0 ? Number.parseInt(n2, 16) : Number.parseInt(t, 10);
    return s === 0 || s > 1114111 || s >= 55296 && s <= 57343 ? "\uFFFD" : String.fromCodePoint(s);
  });
}
function re(l3) {
  try {
    l3 = encodeURI(l3).replace(x.percentDecode, "%");
  } catch {
    return null;
  }
  return l3;
}
function se(l3, e) {
  let t = l3.replace(x.findPipe, (r, o, i) => {
    let u = false, a = o;
    for (; --a >= 0 && i[a] === "\\"; ) u = !u;
    return u ? "|" : " |";
  }), n2 = t.split(x.splitPipe), s = 0;
  if (n2[0].trim() || n2.shift(), n2.length > 0 && !n2.at(-1)?.trim() && n2.pop(), e) if (n2.length > e) n2.splice(e);
  else for (; n2.length < e; ) n2.push("");
  for (; s < n2.length; s++) n2[s] = n2[s].trim().replace(x.slashPipe, "|");
  return n2;
}
function L(l3, e, t) {
  let n2 = l3.length;
  if (n2 === 0) return "";
  let s = 0;
  for (; s < n2; ) {
    let r = l3.charAt(n2 - s - 1);
    if (r === e && !t) s++;
    else if (r !== e && t) s++;
    else break;
  }
  return l3.slice(0, n2 - s);
}
function ie(l3) {
  let e = l3.split(`
`), t = e.length - 1;
  for (; t >= 0 && x.blankLine.test(e[t]); ) t--;
  return e.length - t <= 2 ? l3 : e.slice(0, t + 1).join(`
`);
}
function q(l3) {
  return l3.trim().toLowerCase().toUpperCase().toLowerCase();
}
function Te(l3, e) {
  if (l3.indexOf(e[1]) === -1) return -1;
  let t = 0;
  for (let n2 = 0; n2 < l3.length; n2++) if (l3[n2] === "\\") n2++;
  else if (l3[n2] === e[0]) t++;
  else if (l3[n2] === e[1] && (t--, t < 0)) return n2;
  return t > 0 ? -2 : -1;
}
function oe(l3, e = 0) {
  let t = e, n2 = "";
  for (let s of l3) if (s === "	") {
    let r = 4 - t % 4;
    n2 += " ".repeat(r), t += r;
  } else n2 += s, t++;
  return n2;
}
function Oe(l3, e, t, n2, s) {
  let r = e.href, o = e.title || null, i = l3[1].replace(s.other.outputLinkReplace, "$1"), u = l3[0].charAt(0) === "!";
  n2.state.inLink = true;
  let a = n2.state.linkEmitted, p = n2.state.inRawBlock;
  n2.state.linkEmitted = false;
  let c = n2.inlineTokens(i), d = n2.state.linkEmitted;
  if (n2.state.linkEmitted = a, n2.state.inLink = false, !u) {
    if (d) {
      n2.state.inRawBlock = p;
      return;
    }
    n2.state.linkEmitted = true;
  }
  return { type: u ? "image" : "link", raw: t, href: r, title: o, text: i, tokens: c };
}
function yt(l3, e, t) {
  let n2 = l3.match(t.other.indentCodeCompensation);
  if (n2 === null) return e;
  let s = n2[1];
  return e.split(`
`).map((r) => {
    let o = r.match(t.other.beginningSpace);
    if (o === null) return r;
    let [i] = o;
    return r.slice(Math.min(i.length, s.length));
  }).join(`
`);
}
function we(l3, e, t, n2) {
  if (!e.includes("<")) return false;
  for (let s = 0; s < e.length; s++) {
    if (e[s] === "\\") {
      s++;
      continue;
    }
    if (e[s] === "`") {
      let i = n2.inline.code.exec(e.slice(s));
      if (i) {
        s += i[0].length - 1;
        continue;
      }
    }
    if (e[s] !== "<") continue;
    let r = l3.slice(t + s), o = n2.inline.tag.exec(r) || n2.inline.autolink.exec(r);
    if (o) {
      if (o[0].length > e.length - s) return true;
      s += o[0].length - 1;
    }
  }
  return false;
}
var P = class {
  options;
  rules;
  lexer;
  constructor(e) {
    this.options = e || y;
  }
  space(e) {
    let t = this.rules.block.newline.exec(e);
    if (t && t[0].length > 0) return { type: "space", raw: t[0] };
  }
  code(e) {
    let t = this.rules.block.code.exec(e);
    if (t) {
      let n2 = this.options.pedantic ? t[0] : ie(t[0]), s = n2.replace(this.rules.other.codeRemoveIndent, "");
      return { type: "code", raw: n2, codeBlockStyle: "indented", text: s };
    }
  }
  fences(e) {
    let t = this.rules.block.fences.exec(e);
    if (t) {
      let n2 = t[0], s = yt(n2, t[3] || "", this.rules);
      return { type: "code", raw: n2, lang: t[2] ? t[2].trim().replace(this.rules.inline.anyPunctuation, "$1") : t[2], text: s };
    }
  }
  heading(e) {
    let t = this.rules.block.heading.exec(e);
    if (t) {
      let n2 = t[2].trim();
      if (this.rules.other.endingHash.test(n2)) {
        let s = L(n2, "#");
        (this.options.pedantic || !s || this.rules.other.endingSpaceTabChar.test(s)) && (n2 = s.trim());
      }
      return { type: "heading", raw: L(t[0], `
`), depth: t[1].length, text: n2, tokens: this.lexer.inline(n2) };
    }
  }
  hr(e) {
    let t = this.rules.block.hr.exec(e);
    if (t) return { type: "hr", raw: L(t[0], `
`) };
  }
  blockquote(e) {
    let t = this.rules.block.blockquote.exec(e);
    if (t) {
      let n2 = L(t[0], `
`).split(`
`), s = "", r = "", o = [];
      for (; n2.length > 0; ) {
        let i = false, u = [], a;
        for (a = 0; a < n2.length; a++) if (this.rules.other.blockquoteStart.test(n2[a])) u.push(n2[a]), i = true;
        else if (!i) u.push(n2[a]);
        else break;
        n2 = n2.slice(a);
        let p = u.join(`
`), c = p.replace(this.rules.other.blockquoteSetextReplace, `
    $1`).replace(this.rules.other.blockquoteSetextReplace2, "");
        s = s ? `${s}
${p}` : p, r = r ? `${r}
${c}` : c;
        let d = this.lexer.state.top;
        if (this.lexer.state.top = true, this.lexer.blockTokens(c, o, true), this.lexer.state.top = d, n2.length === 0) break;
        let m = o.at(-1);
        if (m?.type === "code") break;
        if (m?.type === "blockquote") {
          let b = m, g = n2.join(`
`), w = b.raw + `
` + g.replace(this.rules.other.blockquoteSetextReplace2, ""), f = this.blockquote(w);
          o[o.length - 1] = f;
          let M = w.substring(f.raw.length).replace(/^\n/, ""), v = M ? M.split(`
`).length : 0, Z = v ? n2.slice(0, -v) : n2;
          Z.length > 0 && (s = `${s}
${Z.join(`
`)}`), r = r.substring(0, r.length - b.text.length) + f.text;
          break;
        } else if (m?.type === "list") {
          let b = m, g = b.raw + `
` + n2.join(`
`), w = this.list(g);
          o[o.length - 1] = w, s = s.substring(0, s.length - m.raw.length) + w.raw, r = r.substring(0, r.length - b.raw.length) + w.raw, n2 = g.substring(o.at(-1).raw.length).split(`
`);
          continue;
        }
      }
      return { type: "blockquote", raw: s, tokens: o, text: r };
    }
  }
  list(e) {
    let t = this.rules.block.list.exec(e);
    if (t) {
      let n2 = t[1].trim(), s = n2.length > 1, r = { type: "list", raw: "", ordered: s, start: s ? +n2.slice(0, -1) : "", loose: false, items: [] };
      n2 = s ? `\\d{1,9}\\${n2.slice(-1)}` : `\\${n2}`, this.options.pedantic && (n2 = s ? n2 : "[*+-]");
      let o = this.rules.other.listItemRegex(n2), i = false;
      for (; e; ) {
        let a = false, p = "", c = "";
        if (!(t = o.exec(e)) || this.rules.block.hr.test(e)) break;
        p = t[0], e = e.substring(p.length);
        let d = t[2].split(`
`, 1)[0], m = t[1].length, b = this.options.pedantic ? oe(d, m) : d.replace(this.rules.other.leadingSpaceTab, (M) => oe(M, m)), g = e.split(`
`, 1)[0], w = !b.trim(), f = 0;
        if (this.options.pedantic ? (f = 2, c = b.trimStart()) : w ? f = m + 1 : (f = b.search(this.rules.other.nonSpaceChar), f = f > 4 ? 1 : f, c = b.slice(f), f += m), w && this.rules.other.blankLine.test(g) && (p += g + `
`, e = e.substring(g.length + 1), a = true), !a) {
          let M = this.rules.other.nextBulletRegex(f), v = this.rules.other.hrRegex(f), Z = this.rules.other.fencesBeginRegex(f), ae = this.rules.other.headingBeginRegex(f), ye = this.rules.other.htmlBeginRegex(f), Pe = this.rules.other.blockquoteBeginRegex(f);
          for (; e; ) {
            let K = e.split(`
`, 1)[0], H;
            if (g = K, this.options.pedantic ? (g = g.replace(this.rules.other.listReplaceNesting, "  "), H = g) : H = g.replace(this.rules.other.leadingSpaceTab, (Se) => Se.replace(this.rules.other.tabCharGlobal, "    ")), Z.test(g) || ae.test(g) || ye.test(g) || Pe.test(g) || M.test(g) || v.test(g)) break;
            if (H.search(this.rules.other.nonSpaceChar) >= f || !g.trim()) c += `
` + H.slice(f);
            else {
              if (w || b.replace(this.rules.other.tabCharGlobal, "    ").search(this.rules.other.nonSpaceChar) >= 4 || Z.test(b) || ae.test(b) || v.test(b)) break;
              c += `
` + g;
            }
            w = !g.trim(), p += K + `
`, e = e.substring(K.length + 1), b = H.slice(f);
          }
        }
        r.loose || (i ? r.loose = true : this.rules.other.doubleBlankLine.test(p) && (i = true)), r.items.push({ type: "list_item", raw: p, task: !!this.options.gfm && this.rules.other.listIsTask.test(c), loose: false, text: c, tokens: [] }), r.raw += p;
      }
      let u = r.items.at(-1);
      if (u) u.raw = u.raw.trimEnd(), u.text = u.text.trimEnd();
      else return;
      r.raw = r.raw.trimEnd();
      for (let a of r.items) if (this.lexer.state.top = false, a.tokens = this.lexer.blockTokens(a.text, []), !r.loose) {
        let p = a.tokens.filter((d) => d.type === "space"), c = p.length > 0 && p.some((d) => this.rules.other.anyLine.test(d.raw));
        r.loose = c;
      }
      for (let a of r.items) {
        let p = a.tokens[0];
        if (a.task && (p?.type === "text" || p?.type === "paragraph")) {
          a.text = a.text.replace(this.rules.other.listReplaceTask, ""), p.raw = p.raw.replace(this.rules.other.listReplaceTask, ""), p.text = p.text.replace(this.rules.other.listReplaceTask, "");
          for (let d = this.lexer.inlineQueue.length - 1; d >= 0; d--) if (this.rules.other.listIsTask.test(this.lexer.inlineQueue[d].src)) {
            this.lexer.inlineQueue[d].src = this.lexer.inlineQueue[d].src.replace(this.rules.other.listReplaceTask, "");
            break;
          }
          let c = this.rules.other.listTaskCheckbox.exec(a.raw);
          if (c) {
            let d = { type: "checkbox", raw: c[0] + " ", checked: c[0] !== "[ ]" };
            a.checked = d.checked, r.loose ? a.tokens[0] && ["paragraph", "text"].includes(a.tokens[0].type) && "tokens" in a.tokens[0] && a.tokens[0].tokens ? (a.tokens[0].raw = d.raw + a.tokens[0].raw, a.tokens[0].text = d.raw + a.tokens[0].text, a.tokens[0].tokens.unshift(d)) : a.tokens.unshift({ type: "paragraph", raw: d.raw, text: d.raw, tokens: [d] }) : a.tokens.unshift(d);
          }
        } else a.task && (a.task = false);
      }
      if (r.loose) for (let a of r.items) {
        a.loose = true;
        for (let p of a.tokens) p.type === "text" && (p.type = "paragraph");
      }
      return r;
    }
  }
  html(e) {
    let t = this.rules.block.html.exec(e);
    if (t) {
      let n2 = ie(t[0]);
      return { type: "html", block: true, raw: n2, pre: t[1] === "pre" || t[1] === "script" || t[1] === "style", text: n2 };
    }
  }
  def(e) {
    let t = this.rules.block.def.exec(e);
    if (t) {
      let n2 = q(t[1]).replace(this.rules.other.multipleSpaceGlobal, " "), s = t[2] ? t[2].replace(this.rules.other.hrefBrackets, "$1").replace(this.rules.inline.anyPunctuation, "$1") : "", r = t[3] ? t[3].substring(1, t[3].length - 1).replace(this.rules.inline.anyPunctuation, "$1") : t[3];
      return { type: "def", tag: n2, raw: L(t[0], `
`), href: s, title: r };
    }
  }
  table(e) {
    let t = this.rules.block.table.exec(e);
    if (!t || !this.rules.other.tableDelimiter.test(t[2])) return;
    let n2 = se(t[1]), s = t[2].replace(this.rules.other.tableAlignChars, "").split("|"), r = t[3]?.trim() ? t[3].replace(this.rules.other.tableRowBlankLine, "").split(`
`) : [], o = { type: "table", raw: L(t[0], `
`), header: [], align: [], rows: [] };
    if (n2.length === s.length) {
      for (let i of s) this.rules.other.tableAlignRight.test(i) ? o.align.push("right") : this.rules.other.tableAlignCenter.test(i) ? o.align.push("center") : this.rules.other.tableAlignLeft.test(i) ? o.align.push("left") : o.align.push(null);
      for (let i = 0; i < n2.length; i++) o.header.push({ text: n2[i], tokens: this.lexer.inline(n2[i]), header: true, align: o.align[i] });
      for (let i of r) o.rows.push(se(i, o.header.length).map((u, a) => ({ text: u, tokens: this.lexer.inline(u), header: false, align: o.align[a] })));
      return o;
    }
  }
  lheading(e) {
    let t = this.rules.block.lheading.exec(e);
    if (t) {
      let n2 = t[1].trim();
      return { type: "heading", raw: L(t[0], `
`), depth: t[2].charAt(0) === "=" ? 1 : 2, text: n2, tokens: this.lexer.inline(n2) };
    }
  }
  paragraph(e) {
    let t = this.rules.block.paragraph.exec(e);
    if (t) {
      let n2 = t[1].charAt(t[1].length - 1) === `
` ? t[1].slice(0, -1) : t[1];
      return { type: "paragraph", raw: t[0], text: n2, tokens: this.lexer.inline(n2) };
    }
  }
  text(e) {
    let t = this.rules.block.text.exec(e);
    if (t) return { type: "text", raw: t[0], text: t[0], tokens: this.lexer.inline(t[0]) };
  }
  escape(e) {
    let t = this.rules.inline.escape.exec(e);
    if (t) return { type: "escape", raw: t[0], text: t[1] };
  }
  tag(e) {
    let t = this.rules.inline.tag.exec(e);
    if (t) return !this.lexer.state.inLink && this.rules.other.startATag.test(t[0]) ? this.lexer.state.inLink = true : this.lexer.state.inLink && this.rules.other.endATag.test(t[0]) && (this.lexer.state.inLink = false), !this.lexer.state.inRawBlock && this.rules.other.startPreScriptTag.test(t[0]) ? this.lexer.state.inRawBlock = true : this.lexer.state.inRawBlock && this.rules.other.endPreScriptTag.test(t[0]) && (this.lexer.state.inRawBlock = false), { type: "html", raw: t[0], inLink: this.lexer.state.inLink, inRawBlock: this.lexer.state.inRawBlock, block: false, text: t[0] };
  }
  link(e) {
    let t = this.rules.inline.link.exec(e);
    if (t) {
      let n2 = t[0].charAt(0) === "!" ? 2 : 1;
      if (!this.options.pedantic && we(e, t[1], n2, this.rules)) return;
      let s = t[2].trim();
      if (!this.options.pedantic && this.rules.other.startAngleBracket.test(s)) {
        if (!this.rules.other.endAngleBracket.test(s)) return;
        let i = L(s.slice(0, -1), "\\");
        if ((s.length - i.length) % 2 === 0) return;
      } else {
        let i = Te(t[2], "()");
        if (i === -2) return;
        if (i > -1) {
          let a = (t[0].indexOf("!") === 0 ? 5 : 4) + t[1].length + i;
          t[2] = t[2].substring(0, i), t[0] = t[0].substring(0, a).trim(), t[3] = "";
        }
      }
      let r = t[2], o = "";
      if (this.options.pedantic) {
        let i = this.rules.other.pedanticHrefTitle.exec(r);
        i && (r = i[1], o = i[3]);
      } else o = t[3] ? t[3].slice(1, -1) : "";
      return r = r.trim(), this.rules.other.startAngleBracket.test(r) && (this.options.pedantic && !this.rules.other.endAngleBracket.test(s) ? r = r.slice(1) : r = r.slice(1, -1)), Oe(t, { href: r && r.replace(this.rules.inline.anyPunctuation, "$1"), title: o && o.replace(this.rules.inline.anyPunctuation, "$1") }, t[0], this.lexer, this.rules);
    }
  }
  reflink(e, t) {
    let n2;
    if ((n2 = this.rules.inline.reflink.exec(e)) || (n2 = this.rules.inline.nolink.exec(e))) {
      let s = n2[0].charAt(0) === "!" ? 2 : 1;
      if (!this.options.pedantic && we(e, n2[1], s, this.rules)) return;
      let r = (n2[2] || n2[1]).replace(this.rules.other.multipleSpaceGlobal, " "), o = t[q(r)];
      if (!o) {
        let i = n2[0].charAt(0);
        return { type: "text", raw: i, text: i };
      }
      return Oe(n2, o, n2[0], this.lexer, this.rules);
    }
  }
  emStrong(e, t, n2 = "") {
    let s = this.rules.inline.emStrongLDelim.exec(e);
    if (!s || !s[1] && !s[2] && !s[3] && !s[4] || s[4] && n2.match(this.rules.other.unicodeAlphaNumeric)) return;
    if (!(s[1] || s[3] || "") || !n2 || this.rules.inline.punctuation.exec(n2)) {
      let o = [...s[0]].length - 1, i, u, a = o, p = 0, c = s[0][0], d = n2 === c, m = c === "*" ? this.rules.inline.emStrongRDelimAst : this.rules.inline.emStrongRDelimUnd;
      for (m.lastIndex = 0, t = t.slice(-1 * e.length + o); (s = m.exec(t)) !== null; ) {
        if (i = s[1] || s[2] || s[3] || s[4] || s[5] || s[6], !i) continue;
        if (u = [...i].length, s[3] || s[4]) {
          a += u;
          continue;
        } else if (s[5] || s[6]) {
          if (o % 3 && !((o + u) % 3)) {
            p += u;
            continue;
          }
          if (d) break;
        }
        if (a -= u, a > 0) continue;
        u = Math.min(u, u + a + p);
        let b = [...s[0]][0].length, g = e.slice(0, o + s.index + b + u);
        if (Math.min(o, u) % 2) {
          let f = g.slice(1, -1);
          return { type: "em", raw: g, text: f, tokens: this.lexer.inlineTokens(f) };
        }
        let w = g.slice(2, -2);
        return { type: "strong", raw: g, text: w, tokens: this.lexer.inlineTokens(w) };
      }
    }
  }
  codespan(e) {
    let t = this.rules.inline.code.exec(e);
    if (t) {
      let n2 = t[2].replace(this.rules.other.newLineCharGlobal, " "), s = this.rules.other.nonSpaceChar.test(n2), r = this.rules.other.startingSpaceChar.test(n2) && this.rules.other.endingSpaceChar.test(n2);
      return s && r && (n2 = n2.substring(1, n2.length - 1)), { type: "codespan", raw: t[0], text: n2 };
    }
  }
  br(e) {
    let t = this.rules.inline.br.exec(e);
    if (t) return { type: "br", raw: t[0] };
  }
  del(e, t, n2 = "") {
    let s = this.rules.inline.delLDelim.exec(e);
    if (!s) return;
    if (!(s[1] || "") || !n2 || this.rules.inline.punctuation.exec(n2)) {
      let o = [...s[0]].length - 1, i, u, a = o, p = this.rules.inline.delRDelim;
      for (p.lastIndex = 0, t = t.slice(-1 * e.length + o); (s = p.exec(t)) !== null; ) {
        if (i = s[1] || s[2] || s[3] || s[4] || s[5] || s[6], !i || (u = [...i].length, u !== o)) continue;
        if (s[3] || s[4]) {
          a += u;
          continue;
        }
        if (a -= u, a > 0) continue;
        u = Math.min(u, u + a);
        let c = [...s[0]][0].length, d = e.slice(0, o + s.index + c + u), m = d.slice(o, -o);
        return { type: "del", raw: d, text: m, tokens: this.lexer.inlineTokens(m) };
      }
    }
  }
  autolink(e) {
    let t = this.rules.inline.autolink.exec(e);
    if (t) {
      let n2, s;
      return t[2] === "@" ? (n2 = t[1], s = "mailto:" + n2) : (n2 = t[1], s = n2), { type: "link", raw: t[0], text: n2, href: s, autolink: true, tokens: [{ type: "text", raw: n2, text: n2 }] };
    }
  }
  url(e) {
    let t;
    if (t = this.rules.inline.url.exec(e)) {
      let n2, s;
      if (t[2] === "@") n2 = t[0], s = "mailto:" + n2;
      else {
        let r;
        do
          r = t[0], t[0] = this.rules.inline._backpedal.exec(t[0])?.[0] ?? "";
        while (r !== t[0]);
        n2 = t[0], t[1] === "www." ? s = "http://" + t[0] : s = t[0];
      }
      return { type: "link", raw: t[0], text: n2, href: s, autolink: true, tokens: [{ type: "text", raw: n2, text: n2 }] };
    }
  }
  inlineText(e) {
    let t = this.rules.inline.text.exec(e);
    if (t) {
      let n2 = this.lexer.state.inRawBlock;
      return { type: "text", raw: t[0], text: n2 ? t[0] : Re(t[0]), escaped: n2 };
    }
  }
};
var R = class l {
  tokens;
  options;
  state;
  inlineQueue;
  tokenizer;
  constructor(e) {
    this.tokens = [], this.tokens.links = /* @__PURE__ */ Object.create(null), this.options = e || y, this.options.tokenizer = this.options.tokenizer || new P(), this.tokenizer = this.options.tokenizer, this.tokenizer.options = this.options, this.tokenizer.lexer = this, this.inlineQueue = [], this.state = { inLink: false, inRawBlock: false, linkEmitted: false, top: true };
    let t = { other: x, block: j.normal, inline: D.normal };
    this.options.pedantic ? (t.block = j.pedantic, t.inline = D.pedantic) : this.options.gfm && (t.block = j.gfm, this.options.breaks ? t.inline = D.breaks : t.inline = D.gfm), this.tokenizer.rules = t;
  }
  static get rules() {
    return { block: j, inline: D };
  }
  static lex(e, t) {
    return new l(t).lex(e);
  }
  static lexInline(e, t) {
    return new l(t).inlineTokens(e);
  }
  lex(e) {
    e = e.replace(x.carriageReturn, `
`), this.blockTokens(e, this.tokens);
    for (let t = 0; t < this.inlineQueue.length; t++) {
      let n2 = this.inlineQueue[t];
      this.inlineTokens(n2.src, n2.tokens);
    }
    return this.inlineQueue = [], this.tokens;
  }
  blockTokens(e, t = [], n2 = false) {
    this.tokenizer.lexer = this, this.options.pedantic && (e = e.replace(x.tabCharGlobal, "    ").replace(x.spaceLine, ""));
    let s = 1 / 0;
    for (; e; ) {
      if (e.length < s) s = e.length;
      else {
        this.infiniteLoopError(e.charCodeAt(0));
        break;
      }
      let r;
      if (this.options.extensions?.block?.some((i) => (r = i.call({ lexer: this }, e, t)) ? (e = e.substring(r.raw.length), t.push(r), true) : false)) continue;
      if (r = this.tokenizer.space(e)) {
        e = e.substring(r.raw.length);
        let i = t.at(-1);
        r.raw.length === 1 && i !== void 0 ? i.raw += `
` : t.push(r);
        continue;
      }
      if (r = this.tokenizer.code(e)) {
        e = e.substring(r.raw.length);
        let i = t.at(-1);
        i?.type === "paragraph" || i?.type === "text" ? (i.raw += (i.raw.endsWith(`
`) ? "" : `
`) + r.raw, i.text += `
` + r.text, this.inlineQueue.at(-1).src = i.text) : t.push(r);
        continue;
      }
      if (r = this.tokenizer.fences(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.heading(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.hr(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.blockquote(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.list(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.html(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.def(e)) {
        e = e.substring(r.raw.length);
        let i = t.at(-1);
        i?.type === "paragraph" || i?.type === "text" ? (i.raw += (i.raw.endsWith(`
`) ? "" : `
`) + r.raw, i.text += `
` + r.raw, this.inlineQueue.at(-1).src = i.text) : this.tokens.links[r.tag] || (this.tokens.links[r.tag] = { href: r.href, title: r.title }, t.push(r));
        continue;
      }
      if (r = this.tokenizer.table(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      if (r = this.tokenizer.lheading(e)) {
        e = e.substring(r.raw.length), t.push(r);
        continue;
      }
      let o = e;
      if (this.options.extensions?.startBlock) {
        let i = 1 / 0, u = e.slice(1), a;
        this.options.extensions.startBlock.forEach((p) => {
          a = p.call({ lexer: this }, u), typeof a == "number" && a >= 0 && (i = Math.min(i, a));
        }), i < 1 / 0 && i >= 0 && (o = e.substring(0, i + 1));
      }
      if (this.state.top && (r = this.tokenizer.paragraph(o))) {
        let i = t.at(-1);
        n2 && i?.type === "paragraph" ? (i.raw += (i.raw.endsWith(`
`) ? "" : `
`) + r.raw, i.text += `
` + r.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = i.text) : t.push(r), n2 = o.length !== e.length, e = e.substring(r.raw.length);
        continue;
      }
      if (r = this.tokenizer.text(e)) {
        e = e.substring(r.raw.length);
        let i = t.at(-1);
        i?.type === "text" ? (i.raw += (i.raw.endsWith(`
`) ? "" : `
`) + r.raw, i.text += `
` + r.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = i.text) : t.push(r);
        continue;
      }
      if (e) {
        this.infiniteLoopError(e.charCodeAt(0));
        break;
      }
    }
    return this.state.top = true, t;
  }
  inline(e, t = []) {
    return this.inlineQueue.push({ src: e, tokens: t }), t;
  }
  linkInText(e) {
    if (!e.includes("[")) return false;
    let t = this.tokenizer.rules.inline.link;
    for (let n2 of e.matchAll(this.tokenizer.rules.inline.blockSkip)) if (t.test(n2[0]) && e.charAt(n2.index - 1) !== "!") return true;
    for (let n2 of e.matchAll(this.tokenizer.rules.inline.reflinkSearch)) {
      let s = n2[0], r = s.lastIndexOf("[");
      if (!(s.charAt(0) === "!" || !Object.hasOwn(this.tokens.links, q(s.slice(r + 1, -1)))) && !(r > 1 && this.linkInText(s.slice(1, r - 1)))) return true;
    }
    return false;
  }
  inlineTokens(e, t = []) {
    this.tokenizer.lexer = this;
    let n2 = e;
    if (this.tokens.links && e.includes("[")) {
      let i = this.tokenizer.rules.inline.reflinkSearch, u = (a) => {
        let p = a.lastIndexOf("[");
        if (!Object.hasOwn(this.tokens.links, q(a.slice(p + 1, -1)))) return a;
        if (p > 1 && a.charAt(0) !== "!") {
          let c = a.slice(1, p - 1);
          if (this.linkInText(c)) return "[" + c.replace(i, u) + "][" + "a".repeat(a.length - p - 2) + "]";
        }
        return "[" + "a".repeat(a.length - 2) + "]";
      };
      n2 = n2.replace(i, u);
    }
    n2 = n2.replace(this.tokenizer.rules.inline.anyPunctuation, (i) => "+".repeat(i.length)), n2 = n2.replace(this.tokenizer.rules.inline.blockSkip, (i, u, a) => {
      let p = a ? a.length : 0;
      return i.slice(0, p) + "[" + "a".repeat(i.length - p - 2) + "]";
    }), n2 = this.options.hooks?.emStrongMask?.call({ lexer: this }, n2) ?? n2;
    let s = false, r = "", o = 1 / 0;
    for (; e; ) {
      if (e.length < o) o = e.length;
      else {
        this.infiniteLoopError(e.charCodeAt(0));
        break;
      }
      s || (r = ""), s = false;
      let i;
      if (this.options.extensions?.inline?.some((a) => (i = a.call({ lexer: this }, e, t)) ? (e = e.substring(i.raw.length), t.push(i), true) : false)) continue;
      if (i = this.tokenizer.escape(e)) {
        e = e.substring(i.raw.length), t.push(i);
        continue;
      }
      if (i = this.tokenizer.tag(e)) {
        e = e.substring(i.raw.length), t.push(i);
        continue;
      }
      if (i = this.tokenizer.link(e)) {
        e = e.substring(i.raw.length), t.push(i);
        continue;
      }
      if (i = this.tokenizer.reflink(e, this.tokens.links)) {
        e = e.substring(i.raw.length);
        let a = t.at(-1);
        i.type === "text" && a?.type === "text" ? (a.raw += i.raw, a.text += i.text) : t.push(i);
        continue;
      }
      if (i = this.tokenizer.emStrong(e, n2, r)) {
        e = e.substring(i.raw.length), t.push(i);
        continue;
      }
      if (i = this.tokenizer.codespan(e)) {
        e = e.substring(i.raw.length), t.push(i);
        continue;
      }
      if (i = this.tokenizer.br(e)) {
        e = e.substring(i.raw.length), t.push(i);
        continue;
      }
      if (i = this.tokenizer.del(e, n2, r)) {
        e = e.substring(i.raw.length), t.push(i);
        continue;
      }
      if (i = this.tokenizer.autolink(e)) {
        e = e.substring(i.raw.length), t.push(i);
        continue;
      }
      if (!this.state.inLink && (i = this.tokenizer.url(e))) {
        e = e.substring(i.raw.length), t.push(i);
        continue;
      }
      let u = e;
      if (this.options.extensions?.startInline) {
        let a = 1 / 0, p = e.slice(1), c;
        this.options.extensions.startInline.forEach((d) => {
          c = d.call({ lexer: this }, p), typeof c == "number" && c >= 0 && (a = Math.min(a, c));
        }), a < 1 / 0 && a >= 0 && (u = e.substring(0, a + 1));
      }
      if (i = this.tokenizer.inlineText(u)) {
        e = e.substring(i.raw.length), i.raw.slice(-1) !== "_" && (r = i.raw.slice(-1)), s = true;
        let a = t.at(-1);
        a?.type === "text" ? (a.raw += i.raw, a.text += i.text) : t.push(i);
        continue;
      }
      if (e) {
        this.infiniteLoopError(e.charCodeAt(0));
        break;
      }
    }
    return t;
  }
  infiniteLoopError(e) {
    let t = "Infinite loop on byte: " + e;
    if (this.options.silent) console.error(t);
    else throw new Error(t);
  }
};
var S = class {
  options;
  parser;
  constructor(e) {
    this.options = e || y;
  }
  space(e) {
    return "";
  }
  code({ text: e, lang: t, escaped: n2 }) {
    let s = (t || "").match(x.notSpaceStart)?.[0], r = e ? e.replace(x.endingNewline, "") + `
` : "";
    return s ? '<pre><code class="language-' + O(s) + '">' + (n2 ? r : O(r, true)) + `</code></pre>
` : "<pre><code>" + (n2 ? r : O(r, true)) + `</code></pre>
`;
  }
  blockquote({ tokens: e }) {
    return `<blockquote>
${this.parser.parse(e)}</blockquote>
`;
  }
  html({ text: e }) {
    return e;
  }
  def(e) {
    return "";
  }
  heading({ tokens: e, depth: t }) {
    return `<h${t}>${this.parser.parseInline(e)}</h${t}>
`;
  }
  hr(e) {
    return `<hr>
`;
  }
  list(e) {
    let t = e.ordered, n2 = e.start, s = "";
    for (let i = 0; i < e.items.length; i++) {
      let u = e.items[i];
      s += this.listitem(u);
    }
    let r = t ? "ol" : "ul", o = t && n2 !== 1 ? ' start="' + n2 + '"' : "";
    return "<" + r + o + `>
` + s + "</" + r + `>
`;
  }
  listitem(e) {
    return `<li>${this.parser.parse(e.tokens)}</li>
`;
  }
  checkbox({ checked: e }) {
    return "<input " + (e ? 'checked="" ' : "") + 'disabled="" type="checkbox"> ';
  }
  paragraph({ tokens: e }) {
    return `<p>${this.parser.parseInline(e)}</p>
`;
  }
  table(e) {
    let t = "", n2 = "";
    for (let r = 0; r < e.header.length; r++) n2 += this.tablecell(e.header[r]);
    t += this.tablerow({ text: n2 });
    let s = "";
    for (let r = 0; r < e.rows.length; r++) {
      let o = e.rows[r];
      n2 = "";
      for (let i = 0; i < o.length; i++) n2 += this.tablecell(o[i]);
      s += this.tablerow({ text: n2 });
    }
    return s && (s = `<tbody>${s}</tbody>`), `<table>
<thead>
` + t + `</thead>
` + s + `</table>
`;
  }
  tablerow({ text: e }) {
    return `<tr>
${e}</tr>
`;
  }
  tablecell(e) {
    let t = this.parser.parseInline(e.tokens), n2 = e.header ? "th" : "td";
    return (e.align ? `<${n2} align="${e.align}">` : `<${n2}>`) + t + `</${n2}>
`;
  }
  strong({ tokens: e }) {
    return `<strong>${this.parser.parseInline(e)}</strong>`;
  }
  em({ tokens: e }) {
    return `<em>${this.parser.parseInline(e)}</em>`;
  }
  codespan({ text: e }) {
    return `<code>${O(e, true)}</code>`;
  }
  br(e) {
    return "<br>";
  }
  del({ tokens: e }) {
    return `<del>${this.parser.parseInline(e)}</del>`;
  }
  link({ href: e, title: t, text: n2, tokens: s, autolink: r }) {
    let o = r ? O(n2, true) : this.parser.parseInline(s), i = re(e);
    if (i === null) return o;
    e = O(i, r);
    let u = '<a href="' + e + '"';
    return t && (u += ' title="' + O(t) + '"'), u += ">" + o + "</a>", u;
  }
  image({ href: e, title: t, text: n2, tokens: s }) {
    s && (n2 = this.parser.parseInline(s, this.parser.textRenderer));
    let r = re(e);
    if (r === null) return O(n2);
    e = r;
    let o = `<img src="${O(e)}" alt="${O(n2)}"`;
    return t && (o += ` title="${O(t)}"`), o += ">", o;
  }
  text(e) {
    return "tokens" in e && e.tokens ? this.parser.parseInline(e.tokens) : "escaped" in e && e.escaped ? e.text : O(e.text);
  }
};
var z = class {
  strong({ text: e }) {
    return e;
  }
  em({ text: e }) {
    return e;
  }
  codespan({ text: e }) {
    return e;
  }
  del({ text: e }) {
    return e;
  }
  html({ text: e }) {
    return e;
  }
  text({ text: e }) {
    return e;
  }
  link({ text: e }) {
    return "" + e;
  }
  image({ text: e }) {
    return "" + e;
  }
  br() {
    return "";
  }
  checkbox({ raw: e }) {
    return e;
  }
};
var T = class l2 {
  options;
  renderer;
  textRenderer;
  constructor(e) {
    this.options = e || y, this.options.renderer = this.options.renderer || new S(), this.renderer = this.options.renderer, this.renderer.options = this.options, this.renderer.parser = this, this.textRenderer = new z();
  }
  static parse(e, t) {
    return new l2(t).parse(e);
  }
  static parseInline(e, t) {
    return new l2(t).parseInline(e);
  }
  parse(e) {
    this.renderer.parser = this;
    let t = "";
    for (let n2 = 0; n2 < e.length; n2++) {
      let s = e[n2];
      if (this.options.extensions?.renderers?.[s.type]) {
        let o = s, i = this.options.extensions.renderers[o.type].call({ parser: this }, o);
        if (i !== false || !["space", "hr", "heading", "code", "table", "blockquote", "list", "checkbox", "html", "def", "paragraph", "text"].includes(o.type)) {
          t += i || "";
          continue;
        }
      }
      let r = s;
      switch (r.type) {
        case "space": {
          t += this.renderer.space(r);
          break;
        }
        case "hr": {
          t += this.renderer.hr(r);
          break;
        }
        case "heading": {
          t += this.renderer.heading(r);
          break;
        }
        case "code": {
          t += this.renderer.code(r);
          break;
        }
        case "table": {
          t += this.renderer.table(r);
          break;
        }
        case "blockquote": {
          t += this.renderer.blockquote(r);
          break;
        }
        case "list": {
          t += this.renderer.list(r);
          break;
        }
        case "checkbox": {
          t += this.renderer.checkbox(r);
          break;
        }
        case "html": {
          t += this.renderer.html(r);
          break;
        }
        case "def": {
          t += this.renderer.def(r);
          break;
        }
        case "paragraph": {
          t += this.renderer.paragraph(r);
          break;
        }
        case "text": {
          t += this.renderer.text(r);
          break;
        }
        default: {
          let o = 'Token with "' + r.type + '" type was not found.';
          if (this.options.silent) return console.error(o), "";
          throw new Error(o);
        }
      }
    }
    return t;
  }
  parseInline(e, t = this.renderer) {
    this.renderer.parser = this;
    let n2 = "";
    for (let s = 0; s < e.length; s++) {
      let r = e[s];
      if (this.options.extensions?.renderers?.[r.type]) {
        let i = this.options.extensions.renderers[r.type].call({ parser: this }, r);
        if (i !== false || !["escape", "html", "link", "image", "checkbox", "strong", "em", "codespan", "br", "del", "text"].includes(r.type)) {
          n2 += i || "";
          continue;
        }
      }
      let o = r;
      switch (o.type) {
        case "escape": {
          n2 += t.text(o);
          break;
        }
        case "html": {
          n2 += t.html(o);
          break;
        }
        case "link": {
          n2 += t.link(o);
          break;
        }
        case "image": {
          n2 += t.image(o);
          break;
        }
        case "checkbox": {
          n2 += t.checkbox(o);
          break;
        }
        case "strong": {
          n2 += t.strong(o);
          break;
        }
        case "em": {
          n2 += t.em(o);
          break;
        }
        case "codespan": {
          n2 += t.codespan(o);
          break;
        }
        case "br": {
          n2 += t.br(o);
          break;
        }
        case "del": {
          n2 += t.del(o);
          break;
        }
        case "text": {
          n2 += t.text(o);
          break;
        }
        default: {
          let i = 'Token with "' + o.type + '" type was not found.';
          if (this.options.silent) return console.error(i), "";
          throw new Error(i);
        }
      }
    }
    return n2;
  }
};
var _ = class {
  options;
  block;
  constructor(e) {
    this.options = e || y;
  }
  static passThroughHooks = /* @__PURE__ */ new Set(["preprocess", "postprocess", "processAllTokens", "emStrongMask"]);
  static passThroughHooksRespectAsync = /* @__PURE__ */ new Set(["preprocess", "postprocess", "processAllTokens"]);
  preprocess(e) {
    return e;
  }
  postprocess(e) {
    return e;
  }
  processAllTokens(e) {
    return e;
  }
  emStrongMask(e) {
    return e;
  }
  provideLexer(e = this.block) {
    return e ? R.lex : R.lexInline;
  }
  provideParser(e = this.block) {
    return e ? T.parse : T.parseInline;
  }
};
var F = class {
  defaults = I();
  options = this.setOptions;
  parse = this.parseMarkdown(true);
  parseInline = this.parseMarkdown(false);
  Parser = T;
  Renderer = S;
  TextRenderer = z;
  Lexer = R;
  Tokenizer = P;
  Hooks = _;
  constructor(...e) {
    this.use(...e);
  }
  walkTokens(e, t) {
    let n2 = [];
    for (let s of e) switch (n2 = n2.concat(t.call(this, s)), s.type) {
      case "table": {
        let r = s;
        for (let o of r.header) n2 = n2.concat(this.walkTokens(o.tokens, t));
        for (let o of r.rows) for (let i of o) n2 = n2.concat(this.walkTokens(i.tokens, t));
        break;
      }
      case "list": {
        let r = s;
        n2 = n2.concat(this.walkTokens(r.items, t));
        break;
      }
      default: {
        let r = s;
        this.defaults.extensions?.childTokens?.[r.type] ? this.defaults.extensions.childTokens[r.type].forEach((o) => {
          let i = r[o].flat(1 / 0);
          n2 = n2.concat(this.walkTokens(i, t));
        }) : r.tokens && (n2 = n2.concat(this.walkTokens(r.tokens, t)));
      }
    }
    return n2;
  }
  use(...e) {
    let t = this.defaults.extensions || { renderers: {}, childTokens: {} };
    return e.forEach((n2) => {
      let s = { ...n2 };
      if (s.async = this.defaults.async || s.async || false, n2.extensions && (n2.extensions.forEach((r) => {
        if (!r.name) throw new Error("extension name required");
        if ("renderer" in r) {
          let o = t.renderers[r.name];
          o ? t.renderers[r.name] = function(...i) {
            let u = r.renderer.apply(this, i);
            return u === false && (u = o.apply(this, i)), u;
          } : t.renderers[r.name] = r.renderer;
        }
        if ("tokenizer" in r) {
          if (!r.level || r.level !== "block" && r.level !== "inline") throw new Error("extension level must be 'block' or 'inline'");
          let o = t[r.level];
          o ? o.unshift(r.tokenizer) : t[r.level] = [r.tokenizer], r.start && (r.level === "block" ? t.startBlock ? t.startBlock.push(r.start) : t.startBlock = [r.start] : r.level === "inline" && (t.startInline ? t.startInline.push(r.start) : t.startInline = [r.start]));
        }
        "childTokens" in r && r.childTokens && (t.childTokens[r.name] = r.childTokens);
      }), s.extensions = t), n2.renderer) {
        let r = this.defaults.renderer || new S(this.defaults);
        for (let o in n2.renderer) {
          if (!(o in r)) throw new Error(`renderer '${o}' does not exist`);
          if (["options", "parser"].includes(o)) continue;
          let i = o, u = n2.renderer[i], a = r[i];
          r[i] = (...p) => {
            let c = u.apply(r, p);
            return c === false && (c = a.apply(r, p)), c || "";
          };
        }
        s.renderer = r;
      }
      if (n2.tokenizer) {
        let r = this.defaults.tokenizer || new P(this.defaults);
        for (let o in n2.tokenizer) {
          if (!(o in r)) throw new Error(`tokenizer '${o}' does not exist`);
          if (["options", "rules", "lexer"].includes(o)) continue;
          let i = o, u = n2.tokenizer[i], a = r[i];
          r[i] = (...p) => {
            let c = u.apply(r, p);
            return c === false && (c = a.apply(r, p)), c;
          };
        }
        s.tokenizer = r;
      }
      if (n2.hooks) {
        let r = this.defaults.hooks || new _();
        for (let o in n2.hooks) {
          if (!(o in r)) throw new Error(`hook '${o}' does not exist`);
          if (["options", "block"].includes(o)) continue;
          let i = o, u = n2.hooks[i], a = r[i];
          _.passThroughHooks.has(o) ? r[i] = (p) => {
            if (this.defaults.async && _.passThroughHooksRespectAsync.has(o)) return (async () => {
              let d = await u.call(r, p);
              return a.call(r, d);
            })();
            let c = u.call(r, p);
            return a.call(r, c);
          } : r[i] = (...p) => {
            if (this.defaults.async) return (async () => {
              let d = await u.apply(r, p);
              return d === false && (d = await a.apply(r, p)), d;
            })();
            let c = u.apply(r, p);
            return c === false && (c = a.apply(r, p)), c;
          };
        }
        s.hooks = r;
      }
      if (n2.walkTokens) {
        let r = this.defaults.walkTokens, o = n2.walkTokens;
        s.walkTokens = function(i) {
          let u = [];
          return u.push(o.call(this, i)), r && (u = u.concat(r.call(this, i))), u;
        };
      }
      this.defaults = { ...this.defaults, ...s };
    }), this;
  }
  setOptions(e) {
    return this.defaults = { ...this.defaults, ...e }, this;
  }
  lexer(e, t) {
    return R.lex(e, t ?? this.defaults);
  }
  parser(e, t) {
    return T.parse(e, t ?? this.defaults);
  }
  parseMarkdown(e) {
    return (n2, s) => {
      let r = { ...s }, o = { ...this.defaults, ...r }, i = this.onError(!!o.silent, !!o.async);
      if (this.defaults.async === true && r.async === false) return i(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
      if (typeof n2 > "u" || n2 === null) return i(new Error("marked(): input parameter is undefined or null"));
      if (typeof n2 != "string") return i(new Error("marked(): input parameter is of type " + Object.prototype.toString.call(n2) + ", string expected"));
      if (o.hooks && (o.hooks.options = o, o.hooks.block = e), o.async) return (async () => {
        let u = o.hooks ? await o.hooks.preprocess(n2) : n2, p = await (o.hooks ? await o.hooks.provideLexer(e) : e ? R.lex : R.lexInline)(u, o), c = o.hooks ? await o.hooks.processAllTokens(p) : p;
        o.walkTokens && await Promise.all(this.walkTokens(c, o.walkTokens));
        let m = await (o.hooks ? await o.hooks.provideParser(e) : e ? T.parse : T.parseInline)(c, o);
        return o.hooks ? await o.hooks.postprocess(m) : m;
      })().catch(i);
      try {
        o.hooks && (n2 = o.hooks.preprocess(n2));
        let a = (o.hooks ? o.hooks.provideLexer(e) : e ? R.lex : R.lexInline)(n2, o);
        o.hooks && (a = o.hooks.processAllTokens(a)), o.walkTokens && this.walkTokens(a, o.walkTokens);
        let c = (o.hooks ? o.hooks.provideParser(e) : e ? T.parse : T.parseInline)(a, o);
        return o.hooks && (c = o.hooks.postprocess(c)), c;
      } catch (u) {
        return i(u);
      }
    };
  }
  onError(e, t) {
    return (n2) => {
      if (n2.message += `
Please report this to https://github.com/markedjs/marked.`, e) {
        let s = "<p>An error occurred:</p><pre>" + O(n2.message + "", true) + "</pre>";
        return t ? Promise.resolve(s) : s;
      }
      if (t) return Promise.reject(n2);
      throw n2;
    };
  }
};
var E = new F();
function k(l3, e) {
  return E.parse(l3, e);
}
k.options = k.setOptions = function(l3) {
  return E.setOptions(l3), k.defaults = E.defaults, W(k.defaults), k;
};
k.getDefaults = I;
k.defaults = y;
function Pt(...l3) {
  return E.use(...l3), k.defaults = E.defaults, W(k.defaults), k;
}
k.use = Pt;
k.walkTokens = function(l3, e) {
  return E.walkTokens(l3, e);
};
k.parseInline = E.parseInline;
k.Parser = T;
k.parser = T.parse;
k.Renderer = S;
k.TextRenderer = z;
k.Lexer = R;
k.lexer = R.lex;
k.Tokenizer = P;
k.Hooks = _;
k.parse = k;
var gn = k.options;
var fn = k.setOptions;
var mn = k.walkTokens;
var xn = k.parseInline;
var Rn = T.parse;
var Tn = R.lex;

// src/image-client.ts
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
var worker;
var active;
var stopping = false;
var nextId = 0;
var idle;
var queue = [];
var recent = /* @__PURE__ */ new Map();
var REPLY_BUDGET = 48 * 1024 * 1024;
var recentSize = 0;
function remember(key, reply, retain) {
  if (reply.data.length > REPLY_BUDGET || recent.get(key)) return;
  const repeated = recent.delete(key) || retain;
  const added = repeated ? reply.data.length : 0;
  while (recent.size >= 16 || recentSize + added > REPLY_BUDGET) {
    const oldest = recent.keys().next().value;
    recentSize -= recent.get(oldest)?.data.length ?? 0;
    recent.delete(oldest);
  }
  recent.set(key, repeated ? reply : void 0);
  recentSize += added;
}
function unpack(reply) {
  return { ...reply, data: Buffer.from(reply.data, "base64") };
}
function settle(error, value) {
  const job = active;
  active = void 0;
  if (job) {
    clearTimeout(job.timer);
    job.signal?.removeEventListener("abort", job.cancel);
    if (job.grace) {
      clearTimeout(job.grace);
      return;
    }
    if (error) job.reject(error);
    else job.resolve(value);
  }
}
function stop(error) {
  stopping = true;
  settle(error);
  worker?.kill("SIGKILL");
  if (!worker) {
    stopping = false;
    pump();
  }
}
function pump() {
  if (active || stopping) return;
  clearTimeout(idle);
  if (!queue.length) {
    if (worker) {
      const current = worker;
      current.unref();
      for (const stream of [current.stdin, current.stdout, current.stderr]) stream.unref?.();
      idle = setTimeout(() => {
        if (worker === current && !active) {
          stopping = true;
          current.kill();
        }
      }, 5e3);
      idle.unref();
    }
    return;
  }
  active = queue.shift();
  const ready = worker && recent.get(active.key);
  if (ready) {
    settle(void 0, unpack(ready));
    pump();
    return;
  }
  if (!worker) {
    const node = process.env.PI_VIEW_NODE || (process.versions.bun ? "node" : process.execPath);
    const current = worker = spawn(node, [fileURLToPath(new URL("./image-worker.mjs", import.meta.url))], { stdio: ["pipe", "pipe", "pipe"], windowsHide: true });
    let stderr = "";
    current.stderr.on("data", (chunk) => {
      stderr = (stderr + String(chunk)).slice(-4096);
    });
    current.stdin.on("error", (error) => {
      if (worker === current) stop(error);
    });
    const lines = createInterface({ input: current.stdout, crlfDelay: Infinity });
    lines.on("line", (line) => {
      if (worker !== current || stopping) return;
      try {
        const result = JSON.parse(line);
        if (!active || result.id !== active.id) return;
        if (result.error) settle(new Error(result.error));
        else {
          const value = active.grace ? void 0 : unpack(result);
          remember(active.key, result, active.retain);
          settle(void 0, value);
        }
        pump();
      } catch (error) {
        stop(error);
      }
    });
    current.on("error", (error) => {
      if (worker === current) {
        stopping = true;
        settle(new Error(`Image worker could not start: ${error.message}. Install Node.js >=22.19 or set PI_VIEW_NODE.`));
      }
    });
    current.on("close", () => {
      if (worker !== current) return;
      lines.close();
      worker = void 0;
      stopping = false;
      recent.clear();
      recentSize = 0;
      settle(new Error(`Image worker stopped${stderr ? `: ${stderr.trim()}` : ""}`));
      pump();
    });
  }
  worker.ref();
  for (const stream of [worker.stdin, worker.stdout, worker.stderr]) stream.ref?.();
  const job = active;
  if (!job) return;
  job.timer = setTimeout(() => stop(new Error("Image rendering exceeded the 20 second limit")), 2e4);
  worker.stdin.write(job.payload + "\n");
}
function request(operation, data, metadata, signal2, retain) {
  signal2?.throwIfAborted();
  if (data.length > 32 * 1024 * 1024) throw new Error("Image exceeds the 32 MiB worker limit");
  if (queue.length >= 16) throw new Error("Too many pending image previews");
  const key = createHash("sha256").update(JSON.stringify([operation, metadata])).update("\0").update(data).digest("hex");
  const hit = !stopping && recent.get(key);
  if (hit) {
    recent.delete(key);
    recent.set(key, hit);
    if (!active) idle?.refresh();
    const current = worker;
    return Promise.resolve().then(() => {
      signal2?.throwIfAborted();
      if (stopping || worker !== current) throw new Error("Image viewer shut down");
      return unpack(hit);
    });
  }
  const deferred = Promise.withResolvers();
  const id = ++nextId;
  const job = {
    id,
    key,
    retain,
    payload: JSON.stringify({ id, operation, data: data.toString("base64"), ...metadata }),
    resolve: deferred.resolve,
    reject: deferred.reject,
    signal: signal2,
    cancel: () => {
      const error = new Error("Image preview aborted");
      if (active === job) {
        job.grace = setTimeout(() => stop(error), 1e3);
      } else {
        const index = queue.indexOf(job);
        if (index >= 0) queue.splice(index, 1);
      }
      deferred.reject(error);
    }
  };
  signal2?.addEventListener("abort", job.cancel, { once: true });
  queue.push(job);
  pump();
  return deferred.promise;
}
async function decodeImage(data, label, signal2, retain = false) {
  const result = await request("decode", data, { label }, signal2, retain);
  return { data: result.data, width: result.width, height: result.height, label: result.label };
}
async function renderRaster(image2, options, signal2, retain = false) {
  return (await request("render", image2.data, { image: { width: image2.width, height: image2.height, label: image2.label }, options }, signal2, retain)).data;
}
function stopImageWorker() {
  clearTimeout(idle);
  for (const job of queue.splice(0)) {
    job.signal?.removeEventListener("abort", job.cancel);
    job.reject(new Error("Image viewer shut down"));
  }
  if (worker) stop(new Error("Image viewer shut down"));
}

// src/markdown-pie.ts
function parseMarkdownPie(source) {
  if (source.length > 65536 || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/.test(source)) return;
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  let header = false, title, showData = false;
  const slices = [];
  const labels = /* @__PURE__ */ new Set();
  for (const raw of lines) {
    let quoted = false, escaped = false, comment2 = -1;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (quoted && ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === '"') quoted = !quoted;
      if (!quoted && ch === "%" && raw[i + 1] === "%") {
        comment2 = i;
        break;
      }
    }
    if (comment2 >= 0 && raw.slice(comment2).startsWith("%%{")) return;
    const line = (comment2 < 0 ? raw : raw.slice(0, comment2)).trim();
    if (!line) continue;
    if (!header) {
      const match3 = /^pie(?:\s+(showData))?(?:\s+title\s+(.+))?$/.exec(line);
      if (!match3) return;
      header = true;
      showData = !!match3[1];
      title = match3[2]?.trim();
      if (title && title.length > 512) return;
      continue;
    }
    if (/^title(?:\s|$)/.test(line)) {
      if (title !== void 0 || slices.length) return;
      title = line.slice(5).trim();
      if (!title || title.length > 512) return;
      continue;
    }
    const match2 = /^"([^"\\]*)"\s*:\s*((?:[0-9]+\.[0-9]{1,2}|0|[1-9]\d*))$/.exec(line);
    if (!match2) return;
    const label = match2[1];
    const value = match2[2];
    const weight = Number(value);
    if (!label.trim() || label.length > 512 || labels.has(label) || !Number.isFinite(weight) || weight <= 0 || slices.length >= 64) return;
    labels.add(label);
    slices.push({ label, value, weight });
  }
  if (!header || !slices.length) return;
  const max = Math.max(...slices.map((slice) => slice.weight));
  if (slices.some((slice) => slice.weight / max === 0)) return;
  return { title, showData, slices };
}
var COLORS = ["#4e79a7", "#f28e2b", "#e15759", "#76b7b2", "#59a14f", "#edc949", "#af7aa1", "#ff9da7", "#9c755f", "#bab0ac"];
function pieImageTarget(pie) {
  const max = Math.max(...pie.slices.map((slice) => slice.weight));
  const total = pie.slices.reduce((sum, slice) => sum + slice.weight / max, 0);
  let angle = -Math.PI / 2;
  const parts = [];
  for (const [index, slice] of pie.slices.entries()) {
    const sweep = slice.weight / max / total * Math.PI * 2;
    const end = angle + sweep;
    const color = COLORS[index % COLORS.length];
    if (pie.slices.length === 1 || sweep >= Math.PI * 2 - 1e-12) parts.push(`<circle cx="200" cy="200" r="180" fill="${color}"/>`);
    else {
      const x1 = 200 + 180 * Math.cos(angle), y1 = 200 + 180 * Math.sin(angle);
      const x2 = 200 + 180 * Math.cos(end), y2 = 200 + 180 * Math.sin(end);
      parts.push(`<path d="M 200 200 L ${x1} ${y1} A 180 180 0 ${sweep > Math.PI ? 1 : 0} 1 ${x2} ${y2} Z" fill="${color}" stroke="#ffffff" stroke-width="1"/>`);
    }
    if (sweep >= 0.15) {
      const mid = angle + sweep / 2;
      parts.push(`<text x="${200 + 115 * Math.cos(mid)}" y="${200 + 115 * Math.sin(mid)}" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-size="18" font-weight="bold" fill="white" stroke="#222222" stroke-width="2" paint-order="stroke">${index + 1}</text>`);
    }
    angle = end;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">${parts.join("")}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
function pieLegend(pie) {
  const max = Math.max(...pie.slices.map((slice) => slice.weight));
  const total = pie.slices.reduce((sum, slice) => sum + slice.weight / max, 0);
  return [pie.title ? `Pie: ${pie.title}` : "Pie chart", ...pie.slices.map((slice, index) => `${index + 1}. ${slice.label}: ${slice.value} (${(slice.weight / max / total * 100).toFixed(1)}%)`)].join("\n");
}

// src/documents.ts
var TEXT_LIMIT = 2 * 1024 * 1024;
var IMAGE_LIMIT = 32 * 1024 * 1024;
var PDF_LIMIT = 128 * 1024 * 1024;
var REFERENCE_BUDGET = 1024 * 1024;
var imageExtensions = { ".png": true, ".jpg": true, ".jpeg": true, ".gif": true, ".webp": true, ".svg": true };
function isImagePath(path5) {
  return Object.hasOwn(imageExtensions, extname(path5).toLowerCase());
}
function stripTerminalEscapes(text2) {
  return stripVTControlCharacters(text2.replace(/\x1b[P_^][\s\S]*?(?:\x1b\\|$)/g, ""));
}
function safeText(text2) {
  return stripTerminalEscapes(text2).replace(/\r\n?/g, "\n").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/g, "");
}
async function boundedRead(path5, limit, signal2) {
  return (await readWindow(path5, limit, false, signal2)).bytes;
}
async function readWindow(path5, limit, partial, signal2) {
  signal2?.throwIfAborted();
  const file = await open(path5, constants.O_RDONLY | constants.O_NONBLOCK);
  try {
    const stat5 = await file.stat();
    if (!stat5.isFile()) throw new Error("Only regular files can be previewed");
    if (!partial && stat5.size > limit) throw new Error(`File exceeds the ${Math.round(limit / 1024 / 1024)} MiB preview limit`);
    const truncated = stat5.size > limit ? { bytesRead: limit, totalBytes: stat5.size } : void 0;
    const buffer = Buffer.alloc(truncated ? limit : stat5.size + 1);
    let length = 0;
    while (length < buffer.length) {
      signal2?.throwIfAborted();
      const { bytesRead } = await file.read(buffer, length, buffer.length - length, null);
      if (!bytesRead) break;
      length += bytesRead;
    }
    if (length !== Math.min(stat5.size, limit)) throw new Error("File changed while reading; reload the preview");
    return { bytes: buffer.subarray(0, length), truncated };
  } finally {
    await file.close();
  }
}
function markdownBlocks(source) {
  const blocks = [];
  const fragments = [];
  const pending = [];
  let from = 0, copied = 0, text2 = "";
  let widened;
  function flush(to) {
    text2 += source.slice(copied, to);
    if (widened) {
      const { by, lines } = widened;
      text2 = text2.split("\n").map((line, index) => index && index < lines && line.trim() ? " ".repeat(by) + line : line).join("\n");
      widened = void 0;
    }
    if (text2.trim()) {
      const block2 = { kind: "text", text: text2 };
      blocks.push(block2);
      fragments.push({ block: block2, from, to });
    }
    for (const image2 of pending) blocks.push(image2);
    pending.length = 0;
    from = copied = to;
    text2 = "";
  }
  const usages = [];
  const prefix = /^[ \t]*(?:(?:>[ \t]?|(?:[-+*]|\d+[.)])[ \t]+)[ \t]*)*/gm;
  const positions = [];
  let normalized = "";
  for (const match2 of source.matchAll(/[^\n]*\n|[^\n]+$/g)) {
    const line = match2[0];
    const stripped = line.replace(prefix, "");
    const removed = line.length - stripped.length;
    normalized += stripped;
    for (let i = removed; i < line.length; i++) positions.push(match2.index + i);
  }
  function recordImage(at2, stop2, target, alt, standalone = false) {
    text2 += source.slice(copied, positions[at2]);
    copied = positions[stop2 - 1] + 1;
    let label = safeText(alt).trim();
    if (!label && target.length <= 2048 && !/^data:/i.test(target)) label = safeText(target.split(/[?#]/, 1)[0].split(/[\\/]/).pop() ?? "").trim();
    label = label.replace(/\s+/g, " ") || "image";
    pending.push({ kind: "image", target, alt: label });
    if (!standalone) text2 += `\u25A3 ${label.replace(/[\\`*_[\]{}()<>|~!&:@$=]|(?<=www)\./gi, "\\$&")}`;
  }
  function recordUsage(at2, href, title) {
    usages.push({ start: positions[at2], href, title: title ?? null });
  }
  function visit(tokens2, start, end, group) {
    let cursor = start;
    const region = normalized.slice(start, end);
    for (const [index, token] of tokens2.entries()) {
      const raw = token.raw?.replace(prefix, "");
      if (!raw) continue;
      const at2 = start + region.indexOf(raw, cursor - start);
      if (at2 < cursor) continue;
      const stop2 = at2 + raw.length;
      cursor = stop2;
      if (token.type === "image") {
        recordImage(at2, stop2, token.href, token.text);
        continue;
      }
      if (group === "root" && token.type === "paragraph") {
        const image2 = token.tokens?.find((child) => child.type === "image");
        if (image2?.type === "image" && token.raw.trim() === image2.raw) {
          recordImage(at2, stop2, image2.href, image2.text, true);
          flush(copied);
          continue;
        }
      } else if (token.type === "code" && token.lang?.trim() === "mermaid" && /^(?:\s|%%[^\n]*(?:\n|$))*pie(?:\s|$)/.test(token.text)) {
        const fence2 = /^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*\n {0,3}(`{3,}|~{3,})[ \t]*(?:\n|$)/.exec(raw);
        if (fence2 && fence2[1][0] === fence2[2][0] && fence2[2].length >= fence2[1].length) {
          const begin = positions[at2], to = positions[stop2 - 1] + 1;
          flush(begin);
          blocks.push({ kind: "pie", source: source.slice(begin, to), pie: parseMarkdownPie(token.text) });
          from = copied = to;
        }
      } else if (token.type === "link" && raw.startsWith("[") && raw.endsWith("]")) recordUsage(at2, token.href, token.title);
      if (token.type !== "code" && token.type !== "codespan" && token.type !== "html") {
        if ("tokens" in token && Array.isArray(token.tokens)) visit(token.tokens, at2, stop2);
        if (token.type === "list") visit(token.items, at2, stop2, group === "root" ? token.start : void 0);
        if (token.type === "table") mapCells([...token.header, ...token.rows.flat()], at2, stop2);
      }
      if (group !== void 0 && pending.length) {
        flush(positions[stop2 - 1] + 1);
        if (typeof group === "number" && index + 1 < tokens2.length) {
          const { raw: item } = tokens2[index + 1];
          const marker = /^([ \t]*)(\d+)(?=[.)])/.exec(item);
          if (marker) {
            const number = String(group + index + 1);
            text2 = marker[1] + number;
            copied += marker[0].length;
            const by = number.length - marker[2].length;
            if (by > 0) widened = { by, lines: item.trimEnd().split("\n").length };
          }
        }
      }
    }
  }
  function mapCells(cells, at2, stop2) {
    const tableRaw = normalized.slice(at2, stop2);
    let plain = "";
    const map = [];
    let slashes = 0;
    for (let i = 0; i < tableRaw.length; ) {
      map.push(i);
      const ch = tableRaw[i];
      if (ch === "\\" && tableRaw[i + 1] === "|" && slashes % 2 === 0) {
        plain += "|";
        slashes = 0;
        i += 2;
        continue;
      }
      plain += ch;
      slashes = ch === "\\" ? slashes + 1 : 0;
      i += 1;
    }
    map.push(tableRaw.length);
    let cellCursor = 0;
    for (const cell of cells) {
      const cellAt = plain.indexOf(cell.text, cellCursor);
      if (cellAt < 0) continue;
      const cellEnd = cellAt + cell.text.length;
      cellCursor = cellEnd;
      visitCell(cell.tokens ?? [], plain, at2, map, cellAt, cellEnd);
    }
  }
  function visitCell(tokens2, plain, base, map, start, end) {
    let cursor = start;
    for (const token of tokens2) {
      const raw = token.raw;
      if (!raw) continue;
      const at2 = plain.indexOf(raw, cursor);
      if (at2 < cursor || at2 + raw.length > end) continue;
      const stop2 = at2 + raw.length;
      cursor = stop2;
      if (token.type === "image") {
        recordImage(base + map[at2], base + map[stop2], token.href, token.text);
        continue;
      } else if (token.type === "link" && raw.startsWith("[") && raw.endsWith("]")) recordUsage(base + map[at2], token.href, token.title);
      if (token.type !== "code" && token.type !== "codespan" && token.type !== "html") {
        if ("tokens" in token && Array.isArray(token.tokens)) visitCell(token.tokens, plain, base, map, at2, stop2);
      }
    }
  }
  const tokens = k.lexer(source);
  visit(tokens, 0, normalized.length, "root");
  flush(source.length);
  const definitions = /* @__PURE__ */ new Map();
  for (const [name, link2] of Object.entries(tokens.links)) {
    const key = `${link2.href}\0${link2.title ?? ""}`;
    const line = `[${name}]: <${link2.href.replace(/>/g, "%3E")}>${link2.title ? ` ${JSON.stringify(link2.title)}` : ""}`;
    const group = definitions.get(key);
    if (group) group.push(line);
    else definitions.set(key, [line]);
  }
  let usageCursor = 0;
  let budget = REFERENCE_BUDGET;
  for (const { block: block2, from: from2, to } of fragments) {
    const used = /* @__PURE__ */ new Set();
    while (usageCursor < usages.length && usages[usageCursor].start < to) {
      const usage = usages[usageCursor++];
      if (usage.start >= from2) used.add(`${usage.href}\0${usage.title ?? ""}`);
    }
    if (!used.size) continue;
    const lines = [];
    for (const key of used) {
      for (const line of definitions.get(key) ?? []) {
        if (line.length > budget) throw new Error(`Markdown reference definitions exceed the ${Math.round(REFERENCE_BUDGET / 1024 / 1024)} MiB expansion budget`);
        budget -= line.length;
        lines.push(line);
      }
    }
    block2.text += `

${lines.join("\n")}
`;
  }
  return blocks;
}
async function loadDocument(path5, signal2) {
  if (isImagePath(path5)) return { kind: "image", path: path5, image: await loadImage(pathToFileURL(path5).href, dirname(path5), false, signal2) };
  const extension = extname(path5).toLowerCase();
  if (extension === ".pdf") {
    const { pageCount } = await renderPage(path5, 1, 16, signal2);
    return { kind: "pdf", path: path5, pages: pageCount };
  }
  const { bytes, truncated } = await readWindow(path5, TEXT_LIMIT, true, signal2);
  if (bytes.includes(0)) return { kind: "binary", path: path5, bytes, truncated };
  let decoded;
  try {
    decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes, { stream: !!truncated });
  } catch {
    return { kind: "binary", path: path5, bytes, truncated };
  }
  const plain = stripTerminalEscapes(decoded);
  if (/[\x01-\x08\x0e-\x1f\x7f-\x9f]/.test(plain)) return { kind: "binary", path: path5, bytes, truncated };
  let source = plain.replace(/\r\n?/g, "\n").replace(/[\x0b\x0c]/g, "");
  if (truncated) {
    const newline2 = source.lastIndexOf("\n");
    if (newline2 >= 0) source = source.slice(0, newline2 + 1);
  }
  const markdown = [".md", ".markdown", ".mdown", ".mkd"].includes(extension);
  return {
    kind: markdown ? "markdown" : "text",
    path: path5,
    source,
    truncated,
    language: extension.slice(1),
    blocks: markdown ? markdownBlocks(source) : [{ kind: "text", text: source }]
  };
}
async function remoteImage(url, signal2) {
  const parsed = new URL(url);
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error("Unsupported image URL");
  const abort = AbortSignal.any([AbortSignal.timeout(1e4), ...signal2 ? [signal2] : []]);
  const response = await fetch(parsed, { signal: abort, credentials: "omit" });
  if (!response.ok || !response.body) throw new Error(`Image download failed: HTTP ${response.status}`);
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > IMAGE_LIMIT) throw new Error("Remote image exceeds the 32 MiB limit");
      chunks.push(Buffer.from(value));
    }
  } finally {
    await reader.cancel().catch(() => {
    });
  }
  return Buffer.concat(chunks);
}
async function loadImage(target, baseDir, allowRemote, signal2, retain = false) {
  let bytes;
  if (/^https?:\/\//i.test(target)) {
    if (!allowRemote) throw new Error("Remote image not fetched; press f to allow remote images for this preview");
    bytes = await remoteImage(target, signal2);
  } else if (/^data:/i.test(target)) {
    const match2 = /^data:image\/(?:png|jpeg|gif|webp|svg\+xml);base64,([A-Za-z0-9+/=\s]+)$/i.exec(target);
    if (!match2 || target.length > IMAGE_LIMIT * 1.4) throw new Error("Unsupported or oversized embedded image");
    bytes = Buffer.from(match2[1], "base64");
  } else {
    if (/^[a-z][a-z\d+.-]*:/i.test(target) && !target.startsWith("file:") && !/^[a-z]:[\\/]/i.test(target)) throw new Error("Unsupported image scheme");
    let path5 = target.startsWith("file:") ? fileURLToPath2(target) : target;
    if (!target.startsWith("file:")) {
      const suffix = path5.search(/[?#]/);
      if (suffix >= 0) path5 = path5.slice(0, suffix);
      try {
        path5 = decodeURIComponent(path5);
      } catch {
      }
    }
    bytes = await boundedRead(resolve2(baseDir, path5), IMAGE_LIMIT, signal2);
  }
  return decodeImage(bytes, target.startsWith("data:") ? "embedded image" : target, signal2, retain);
}
function run(command, args, signal2) {
  const { promise, resolve: resolveResult, reject } = Promise.withResolvers();
  let failure = null;
  let output = "";
  const child = execFile(command, args, {
    signal: signal2,
    timeout: 2e4,
    killSignal: "SIGKILL",
    maxBuffer: TEXT_LIMIT,
    encoding: "utf8",
    windowsHide: true
  }, (error, stdout) => {
    failure = error;
    output = stdout;
  });
  child.once("close", () => {
    if (failure?.code === "ENOENT") {
      const poppler = command === "pdftotext";
      reject(new Error(`${command} is missing${poppler ? ". Install Poppler (brew install poppler / apt install poppler-utils)." : ""}`));
    } else if (failure) reject(new Error(safeText(failure.message)));
    else resolveResult(output);
  });
  return promise;
}
async function checkPdf(path5, signal2) {
  signal2?.throwIfAborted();
  const file = await open(path5, constants.O_RDONLY | constants.O_NONBLOCK);
  try {
    const stat5 = await file.stat();
    if (!stat5.isFile() || stat5.size > PDF_LIMIT) throw new Error("PDF must be a regular file no larger than 128 MiB");
    const signature = Buffer.alloc(5);
    await file.read(signature, 0, 5, 0);
    if (signature.toString() !== "%PDF-") throw new Error("Invalid PDF signature");
  } finally {
    await file.close();
  }
}
var rendering = Promise.resolve();
async function renderPage(path5, page, longSide, signal2) {
  await checkPdf(path5, signal2);
  signal2?.throwIfAborted();
  const { promise, reject } = Promise.withResolvers();
  let abandoned = false;
  const stop2 = (reason) => {
    abandoned = true;
    reject(reason);
  };
  const abort = () => stop2(signal2?.reason);
  signal2?.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(() => stop2(new Error("PDF render timed out after 20 seconds")), 2e4);
  const render = rendering.then(() => abandoned ? promise : renderPdfPage(path5, page, longSide));
  rendering = render.catch(() => {
  });
  try {
    return await Promise.race([render, promise]);
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ERR_PDF_LOAD") {
      throw new Error("Cannot load encrypted or invalid PDF", { cause: error });
    }
    throw error;
  } finally {
    clearTimeout(timer);
    signal2?.removeEventListener("abort", abort);
  }
}
async function loadPdfPage(path5, page, signal2) {
  if (!Number.isSafeInteger(page) || page < 1) throw new Error("Invalid PDF page number");
  const { png, width, height } = await renderPage(path5, page, 2400, signal2);
  return { data: Buffer.from(png.buffer, png.byteOffset, png.byteLength), width, height, label: `${path5} \xB7 page ${page}` };
}
async function pdfText(path5, signal2) {
  await checkPdf(path5, signal2);
  return safeText(await run("pdftotext", ["-layout", path5, "-"], signal2));
}
async function mediaDiagnostics() {
  const node = process.env.PI_VIEW_NODE || (process.versions.bun ? "node" : process.execPath);
  return Promise.all([["pdftotext"], [node, "Node image worker"]].map(async ([command, label]) => {
    try {
      await run(command, label ? ["--version"] : ["-v"]);
      return `${label ?? command}: available`;
    } catch (error) {
      return `${label ?? command}: ${safeText(error.message)}`;
    }
  }));
}

// src/viewer.ts
import { lstat as lstat2, mkdir, rename, rm, stat as stat2, writeFile } from "node:fs/promises";
import { basename as basename3, dirname as dirname4, extname as extname3, join as join4, relative as relative3, sep as sep3 } from "node:path";
import { pathToFileURL as pathToFileURL2 } from "node:url";
import { stripVTControlCharacters as stripVTControlCharacters2 } from "node:util";

// node_modules/@oh-my-pi/pi-utils/src/format.ts
var SEC = 1e3;
var MIN = 60 * SEC;
var HOUR = 60 * MIN;
var DAY = 24 * HOUR;
var BYTE_UNITS = ["KB", "MB", "GB"];
function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes}B`;
  let value = bytes / 1024;
  let unit = 0;
  while (unit < BYTE_UNITS.length - 1 && Number(value.toFixed(1)) >= 1024) {
    value /= 1024;
    unit++;
  }
  return `${value.toFixed(1)}${BYTE_UNITS[unit]}`;
}

// src/viewer.ts
import { markdownLook } from "@oh-my-pi/pi-tui/text/markdown/look";

// src/line-input.ts
var LineInput = class {
  value = "";
  cursor = 0;
  focused = true;
  onSubmit;
  getValue() {
    return this.value;
  }
  setValue(value) {
    this.value = value;
    this.cursor = value.length;
  }
  invalidate() {
  }
  boundaries() {
    return [...new Intl.Segmenter(void 0, { granularity: "grapheme" }).segment(this.value)].map((part) => part.index).concat(this.value.length);
  }
  handleInput(raw) {
    const paste = /^\x1b\[200~([\s\S]*)\x1b\[201~$/.exec(raw);
    if (paste) {
      const text2 = paste[1].replace(/[\x00-\x1f\x7f-\x9f]/g, " ");
      this.value = this.value.slice(0, this.cursor) + text2 + this.value.slice(this.cursor);
      this.cursor += text2.length;
      return;
    }
    const key = keyOf(raw);
    if (!key || key.kind === "release") return;
    const boundaries = this.boundaries();
    const previous = boundaries.filter((index) => index < this.cursor).at(-1) ?? 0;
    const next = boundaries.find((index) => index > this.cursor) ?? this.value.length;
    const before = this.value.slice(0, this.cursor);
    const after = this.value.slice(this.cursor);
    const wordBack = before.replace(/[\p{L}\p{N}]*[^\p{L}\p{N}]*$/u, "").length;
    const wordForward = this.cursor + /^[^\p{L}\p{N}]*[\p{L}\p{N}]*/u.exec(after)[0].length;
    switch (motionId(key.id)) {
      case "enter":
        this.onSubmit?.(this.value);
        return;
      case "left":
        this.cursor = previous;
        return;
      case "right":
        this.cursor = next;
        return;
      case "home":
      case "ctrl+a":
        this.cursor = 0;
        return;
      case "end":
      case "ctrl+e":
        this.cursor = this.value.length;
        return;
      case "alt+b":
        this.cursor = wordBack;
        return;
      case "alt+f":
        this.cursor = wordForward;
        return;
      case "backspace":
        this.value = this.value.slice(0, previous) + after;
        this.cursor = previous;
        return;
      case "delete":
      case "ctrl+d":
        this.value = before + this.value.slice(next);
        return;
      case "ctrl+u":
        this.value = after;
        this.cursor = 0;
        return;
      case "ctrl+k":
        this.value = before;
        return;
      case "alt+d":
        this.value = before + this.value.slice(wordForward);
        return;
      case "alt+backspace":
        this.value = this.value.slice(0, wordBack) + after;
        this.cursor = wordBack;
        return;
      case "ctrl+w": {
        const start = before.replace(/\s*\S+\s*$/u, "").length;
        this.value = this.value.slice(0, start) + after;
        this.cursor = start;
        return;
      }
    }
    if (key.text && !/[\x00-\x1f\x7f-\x9f]/.test(key.text)) {
      this.value = this.value.slice(0, this.cursor) + key.text + this.value.slice(this.cursor);
      this.cursor += key.text.length;
    }
  }
  render(width) {
    width = Math.max(1, width);
    const before = this.value.slice(0, this.cursor);
    const after = this.value.slice(this.cursor);
    const next = [...new Intl.Segmenter(void 0, { granularity: "grapheme" }).segment(after)][0]?.segment ?? " ";
    const caret = this.focused ? `\x1B[7m${next}\x1B[27m` : next;
    const full = before + caret + after.slice(next === " " && !after ? 0 : next.length);
    const start = Math.max(0, visibleWidth(before) + (this.focused ? Math.max(1, visibleWidth(next)) : 0) - width);
    return [sliceByColumn(full, start, width)];
  }
};

// src/keys.ts
var bind = (keys, help) => ({ keys: keys.split(" "), help });
var VIEW = {
  back: bind("q escape", "Back one level; close only at the outermost view"),
  close: bind("ctrl+c", "Close immediately (Esc or C-g cancels a prompt)"),
  up: bind("up k", "Scroll up"),
  down: bind("down j", "Scroll down"),
  pageUp: bind("pageUp", "Previous screen"),
  pageDown: bind("pageDown space", "Next screen"),
  left: bind("left h", "Scroll long lines left when wrapping is off"),
  right: bind("right l", "Scroll long lines right when wrapping is off"),
  home: bind("home", "Start of text"),
  end: bind("end", "End of text"),
  search: bind("/ ctrl+s ctrl+r", "Search; in the prompt Tab or C-s: next, C-r: previous"),
  next: bind("tab n", "Next search match (wraps)"),
  previous: bind("p", "Previous search match (wraps)"),
  select: bind("v", "Select source lines (Markdown switches to its source)"),
  reference: bind("y", "Put path:lines in the input box; it is never sent"),
  changes: bind("c", "Changes against HEAD, or back to the file"),
  wrap: bind("w", "Toggle line wrapping"),
  numbers: bind("#", "Toggle source line numbers (remembered)"),
  source: bind("s", "Markdown source / PDF extracted text"),
  edit: bind("e", "Edit in Emacs (C-x C-s saves, C-x C-c returns)"),
  shell: bind("!", "Shell in the right pane, focused immediately"),
  mindmap: bind("x", "Mind map of a Markdown file (? there lists its keys)"),
  image: bind("enter i", "Focus the first visible Markdown image"),
  leave: bind("b", "Return from an image, help or diagnostics"),
  remote: bind("f", "Ask to fetch remote Markdown images"),
  reload: bind("r", "Reload (source file changes also reload)"),
  browse: bind("o", "Browse the current file's directory"),
  help: bind("?", "This help"),
  diagnostics: bind("d", "Terminal capabilities and PDF text support")
};
var IMAGE = {
  zoomIn: bind("+ =", "Zoom in"),
  zoomOut: bind("-", "Zoom out"),
  fit: bind("0", "Fit to the window"),
  actual: bind("1", "Actual raster size"),
  previous: bind("[ pageUp", "Previous directory image (wraps) or PDF page"),
  next: bind("] pageDown", "Next directory image (wraps) or PDF page"),
  page: bind("g", "Jump to a PDF page")
};
var LIST = {
  open: bind("enter right l", "Open the selected file or directory"),
  parent: bind("left h backspace ^", "Parent directory (the child stays selected)"),
  next: bind("down j n", "Next entry"),
  previous: bind("up k p", "Previous entry"),
  changes: bind("c", "Only files changed against HEAD, or everything"),
  reference: bind("y", "Put the selected path in the input box"),
  newFile: bind("a", "New file"),
  newDirectory: bind("A +", "New directory"),
  rename: bind("R", "Rename the selected entry"),
  remove: bind("D delete", "Delete the selected entry (asks first)"),
  refresh: bind("g r", "Re-read the directory"),
  filter: bind("/ ctrl+s ctrl+r", "Filter by name")
};
var MAP = {
  read: bind("space", "\u5F80\u4E0B\u8BFB\uFF1A\u5148\u6253\u5F00\u9605\u8BFB\u680F\uFF0C\u8BFB\u5B8C\u4E00\u4E2A\u8282\u70B9\u63A5\u7740\u4E0B\u4E00\u4E2A"),
  readBack: bind("backspace", "\u5F80\u56DE\u8BFB"),
  pane: bind("enter", "\u6253\u5F00 / \u5173\u95ED\u9605\u8BFB\u680F\uFF08\u9009\u4E2D\u8282\u70B9\u7684\u5B8C\u6574\u539F\u6587\uFF09"),
  pageDown: bind("pageDown", "\u9605\u8BFB\u680F\u4E0B\u7FFB\u4E00\u5C4F\uFF1B\u672A\u6253\u5F00\u65F6\u753B\u9762\u4E0B\u79FB\u4E00\u5C4F"),
  pageUp: bind("pageUp", "\u9605\u8BFB\u680F\u4E0A\u7FFB\u4E00\u5C4F\uFF1B\u672A\u6253\u5F00\u65F6\u753B\u9762\u4E0A\u79FB\u4E00\u5C4F"),
  up: bind("up k", "\u4E0A\u4E00\u4E2A\u8282\u70B9"),
  down: bind("down j", "\u4E0B\u4E00\u4E2A\u8282\u70B9"),
  left: bind("left h", "\u5411\u5DE6\uFF1A\u7236\u8282\u70B9\uFF0C\u6216\u5DE6\u4FA7\u7684\u5B50\u8282\u70B9\uFF1B\u9C7C\u9AA8\u56FE\u4E2D\u4E3A\u5DE6\u8FB9\u7684\u5206\u652F"),
  right: bind("right l", "\u5411\u53F3\uFF1A\u4E0A\u6B21\u505C\u7559\u7684\u5B50\u8282\u70B9\uFF0C\u6216\u7236\u8282\u70B9\uFF1B\u9C7C\u9AA8\u56FE\u4E2D\u4E3A\u53F3\u8FB9\u7684\u5206\u652F"),
  branchPrevious: bind("[", "\u4E0A\u4E00\u4E2A\u4E3B\u5206\u652F"),
  branchNext: bind("]", "\u4E0B\u4E00\u4E2A\u4E3B\u5206\u652F"),
  home: bind("home g", "\u6839\u8282\u70B9"),
  end: bind("end", "\u6700\u540E\u4E00\u4E2A\u8282\u70B9"),
  tags: bind("f", "\u7ED9\u753B\u9762\u5185\u7684\u8282\u70B9\u6807\u4E0A\u5B57\u6BCD\uFF0C\u6309\u5B57\u6BCD\u76F4\u63A5\u9009\u4E2D"),
  retreat: bind("b", "\u56DE\u5230\u8DF3\u8F6C\u524D\u7684\u8282\u70B9\uFF08f\u3001\u641C\u7D22\u3001[ ]\u3001Home / End \u4E4B\u540E\uFF09"),
  panUp: bind("K shift+up", "\u753B\u9762\u4E0A\u79FB\uFF0C\u9009\u4E2D\u8282\u70B9\u4E0D\u53D8"),
  panDown: bind("J shift+down", "\u753B\u9762\u4E0B\u79FB"),
  panLeft: bind("H shift+left", "\u753B\u9762\u5DE6\u79FB"),
  panRight: bind("L shift+right", "\u753B\u9762\u53F3\u79FB"),
  centre: bind("ctrl+l", "\u9009\u4E2D\u8282\u70B9\u5C45\u4E2D"),
  zoomIn: bind("+ =", "\u653E\u5927"),
  zoomOut: bind("-", "\u7F29\u5C0F"),
  overview: bind("z", "\u6574\u5F20\u56FE / \u539F\u6765\u7684\u7F29\u653E\uFF0C\u6765\u56DE\u5207\u6362"),
  fold: bind("tab", "\u6298\u53E0 / \u5C55\u5F00\u9009\u4E2D\u8282\u70B9"),
  only: bind(".", "\u53EA\u5C55\u5F00\u5F53\u524D\u5206\u652F\uFF0C\u6536\u8D77\u5176\u4F59\u5206\u652F"),
  levels: bind("1 2 3 4 5 6 7 8 9", "\u5C55\u5F00\u5230\u7B2C\u51E0\u7EA7"),
  expandAll: bind("0", "\u5168\u90E8\u5C55\u5F00"),
  search: bind("/", "\u641C\u7D22\uFF1B\u8F93\u5165\u65F6 C-s / C-r \u8DF3\u5230\u4E0B / \u4E0A\u4E00\u5904"),
  searchAgain: bind("ctrl+s ctrl+r", "\u7EE7\u7EED\u7F16\u8F91\u4E0A\u6B21\u7684\u641C\u7D22"),
  next: bind("n", "\u4E0B\u4E00\u5904\u5339\u914D"),
  previous: bind("N", "\u4E0A\u4E00\u5904\u5339\u914D"),
  clear: bind("ctrl+g", "\u6E05\u9664\u641C\u7D22"),
  layout: bind("m", "\u5207\u6362\u56FE\u5F62\u5E03\u5C40"),
  mode: bind("v", "\u5207\u6362\u56FE\u5F62 / \u6587\u5B57\u89C6\u56FE"),
  reference: bind("y", "\u628A \u8DEF\u5F84:\u884C\u53F7 \u653E\u8FDB\u8F93\u5165\u6846"),
  export: bind("P", "\u6574\u5F20\u5BFC\u56FE\u5B58\u4E3A PNG"),
  reload: bind("r", "\u91CD\u65B0\u8BFB\u53D6\u6587\u4EF6"),
  help: bind("?", "\u6253\u5F00 / \u5173\u95ED\u8FD9\u4EFD\u6309\u952E\u8868"),
  back: bind("q escape", "\u9010\u7EA7\u9000\u56DE\uFF1A\u6309\u952E\u8868\u3001\u9605\u8BFB\u680F\u3001\u641C\u7D22\u3001\u5BFC\u56FE\uFF1BEsc \u4E5F\u53D6\u6D88\u8DF3\u8F6C\u5B57\u6BCD")
};
function pressed(binding, id, text2) {
  return binding.keys.some((key) => key === (key.length === 1 ? text2 : id));
}
var NAMES = {
  escape: "Esc",
  up: "\u2191",
  down: "\u2193",
  left: "\u2190",
  right: "\u2192",
  pageUp: "PgUp",
  pageDown: "PgDn",
  home: "Home",
  end: "End",
  enter: "Enter",
  tab: "Tab",
  space: "Space",
  backspace: "Backspace",
  delete: "Delete"
};
var keyLabel = (key) => NAMES[key] ?? (key.startsWith("shift+") ? `S-${keyLabel(key.slice(6))}` : key.replace(/^ctrl\+/, "C-"));
function hint(text2, ...bindings) {
  return `${bindings.map((binding) => keyLabel(binding.keys[0])).join("/")}: ${text2}`;
}
var section = (bindings) => Object.values(bindings).map(({ keys, help }) => `${keys.map(keyLabel).join("  ").padEnd(26)} ${help}`).join("\n");
var MAP_HELP = section(MAP);
var HELP = `omp-view \u2014 local previews; nothing is sent to the model

/view <path> or /v <path>    Tab completes files and directories
/view <path>:<line>        Open at a line (a PDF page for PDFs)
/view or /v                Quick Open: recent files, paths, fuzzy file names
Cmd+P / Ctrl+P on Windows   Quick Open (inside omp-view, Ctrl+P moves up)
/view --diagnostics        Terminal capabilities and PDF text support

Emacs chords act as the keys they name on every omp-view screen:
C-p C-n C-b C-f = Up Down Left Right \xB7 M-v C-v = PgUp PgDn \xB7 M-< M-> = Home End
(Alt/Meta chords need Option sent as Alt in macOS terminals.)

${section(VIEW)}

Selecting lines: \u2191 \u2193 PgUp PgDn Home End extend, y inserts the reference, v / Esc cancels.
Shell: C-x then o, or F6, switches sides (tmux: prefix then o).
VIEW_PATH is the selected entry or previewed file.

On an image or PDF page (arrows / hjkl pan):
${section(IMAGE)}

In a directory (/view <dir>, or o), like Emacs Dired:
${section(LIST)}

PNG, JPEG, static GIF, WebP and SVG; SVG is rasterized.
Images are bounded to 4096px per side; actual size uses that raster.
PDF pages render natively; extracted text needs Poppler's pdftotext. Scans have no text without OCR.
Files over 2 MiB show their beginning only; the title says how much.
Binary files show byte offsets, hex bytes and printable ASCII side by side.
HTML opens as source only. Scripts never run; remote images are not fetched automatically.
Quick Open: arrows or C-p/C-n select, Tab completes, Enter opens; Esc clears then closes.
PI_VIEW_SHORTCUT overrides Quick Open (for example: ctrl+alt+p).
Ghostty forwarding if needed: keybind = super+p=csi:112;9u
PI_VIEW_IMAGES=off forces text/path fallbacks.`;

// src/changes.ts
import { execFile as execFile2 } from "node:child_process";
import { realpath } from "node:fs/promises";
import { basename, dirname as dirname2, isAbsolute as isAbsolute2, join as join2, relative as relative2, resolve as resolve3, sep as sep2 } from "node:path";
import { vcsDiscover } from "@oh-my-pi/pi-natives";
var MAX_BYTES = 2 * 1024 * 1024;
var CONFLICTS = ["DD", "AU", "UD", "UA", "DU", "AA", "UU"];
function changeKind(xy) {
  if (CONFLICTS.includes(xy)) return "conflicted";
  if (xy === "??") return "untracked";
  if (xy.includes("D")) return "deleted";
  if (xy.includes("R")) return "renamed";
  if (xy.includes("A") || xy.includes("C")) return "added";
  return "modified";
}
function parseStatus(status) {
  const records = status.split("\0");
  const entries = [];
  for (let i = 0; i < records.length - 1; i++) {
    const xy = records[i].slice(0, 2);
    const relative6 = records[i].slice(3);
    entries.push(/[RC]/.test(xy) ? { xy, relative: relative6, previous: records[++i] } : { xy, relative: relative6 });
  }
  return entries;
}
async function below(root, directory) {
  const local = relative2(root, directory);
  return local === ".." || local.startsWith(`..${sep2}`) || isAbsolute2(local) ? relative2(root, await realpath(directory)) : local;
}
async function listChanges(path5, signal2) {
  signal2?.throwIfAborted();
  const directory = resolve3(path5);
  const repo = vcsDiscover(directory);
  if (!repo) return void 0;
  const root = repo.root();
  const jj = repo.asJj();
  const base = await below(root, directory);
  if (jj) await jj.changedFiles([], true, signal2);
  const status = await repo.statusPorcelain({ untracked: "all", nulTerminated: true }, signal2);
  const files = parseStatus(status).map(({ xy, relative: name, previous }) => {
    const kind = changeKind(xy);
    const staged = !jj && kind !== "conflicted" && xy[0] !== " " && xy[0] !== "?";
    return {
      path: join2(directory, relative2(base, name)),
      relative: name,
      kind,
      staged,
      unstaged: !!jj || kind === "conflicted" || xy[1] !== " ",
      ...previous !== void 0 && { previous }
    };
  });
  files.sort((a, b) => a.relative < b.relative ? -1 : a.relative > b.relative ? 1 : 0);
  return { root, files };
}
function cliDiff(cwd, command, args, signal2) {
  const { promise, resolve: resolve6, reject } = Promise.withResolvers();
  execFile2(command, args, { cwd, signal: signal2, maxBuffer: MAX_BYTES, encoding: "buffer" }, (error, stdout) => {
    if (error?.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") {
      reject(new Error("Diff exceeds the 2 MiB preview limit"));
    } else if (error && !(error.code === 1 && args.includes("--no-index"))) {
      reject(error);
    } else {
      resolve6(stdout.toString("utf8"));
    }
  });
  return promise;
}
async function fileDiff(file, signal2) {
  signal2?.throwIfAborted();
  const repo = vcsDiscover(dirname2(file));
  if (!repo) return "";
  const root = repo.root();
  const name = join2(await below(root, dirname2(file)), basename(file)).split(sep2).join("/");
  let patch;
  if (repo.asJj()) {
    patch = await cliDiff(root, "jj", ["diff", "--git", "--color=never", "--", `root-file:${JSON.stringify(name)}`], signal2);
  } else {
    const files = [`:(literal)${name}`];
    const status = await repo.statusPorcelain({ untracked: "all", nulTerminated: true, pathspecs: files }, signal2);
    if (!status) return "";
    const xy = status.slice(0, 2);
    let args;
    if (xy === "??" || !await repo.headId(signal2)) {
      if (xy[1] === "D") return "";
      args = ["--no-index", "--", "/dev/null", name === "-" ? "./-" : name];
    } else {
      if (changeKind(xy) === "added") {
        const all = parseStatus(await repo.statusPorcelain({ untracked: "no", nulTerminated: true }, signal2));
        const previous = all.find((entry) => entry.relative === name)?.previous;
        if (previous !== void 0) files.push(`:(literal)${previous}`);
      }
      args = ["--find-renames", "HEAD", "--", ...files];
    }
    patch = await cliDiff(root, "git", [
      "-c",
      "diff.autoRefreshIndex=false",
      "--no-optional-locks",
      "diff",
      "--no-color",
      "--no-ext-diff",
      "--no-textconv",
      ...args
    ], signal2);
  }
  return patch.match(/^Binary files .* differ$/m)?.[0] ?? patch;
}

// src/file-details.ts
import { lstat } from "node:fs/promises";
import { extname as extname2 } from "node:path";
var unavailable = "\u2014";
function fileType(name) {
  const extension = extname2(name).slice(1);
  return /^[a-zA-Z0-9]+$/.test(extension) ? extension.toUpperCase() : "File";
}
function typeFromStats(stats, name) {
  if (stats.isSymbolicLink()) return "Link";
  if (stats.isDirectory()) return "Dir";
  if (stats.isFile()) return fileType(name);
  if (stats.isBlockDevice()) return "Block";
  if (stats.isCharacterDevice()) return "Char";
  if (stats.isFIFO()) return "FIFO";
  if (stats.isSocket()) return "Socket";
  return "Other";
}
function permissions(mode) {
  const bits = [256, 128, 64, 32, 16, 8, 4, 2, 1];
  const chars = ["r", "w", "x", "r", "w", "x", "r", "w", "x"];
  const result = bits.map((bit, index) => mode & bit ? chars[index] : "-");
  for (const [index, special] of [[2, 2048], [5, 1024], [8, 512]]) {
    if (mode & special) {
      const marker = index === 8 ? "t" : "s";
      result[index] = mode & bits[index] ? marker : marker.toUpperCase();
    }
  }
  return result.join("");
}
function createdDate(stats) {
  if (!Number.isFinite(stats.birthtimeMs) || stats.birthtimeMs === 0) return unavailable;
  const date = stats.birthtime;
  if (!Number.isFinite(date.getTime())) return unavailable;
  return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
async function readFileDetails(entry) {
  let stats;
  try {
    stats = await lstat(entry.path);
  } catch (error) {
    if (!(error instanceof Error) || !("code" in error)) throw error;
    return { type: entry.directory ? "Dir" : fileType(entry.name), permissions: unavailable, size: unavailable, created: unavailable };
  }
  return {
    type: typeFromStats(stats, entry.name),
    permissions: process.platform === "win32" ? unavailable : permissions(stats.mode),
    size: stats.isFile() ? formatBytes(stats.size) : unavailable,
    created: createdDate(stats)
  };
}

// src/file-columns.ts
var TYPE = { label: "Type", key: "type", width: 6 };
var MODE = { label: "Mode", key: "permissions", width: 9 };
var SIZE = { label: "Size", key: "size", width: 9, right: true };
var CREATED = { label: "Created", key: "created", width: 10 };
var GAP = " ";
var MIN_NAME_WIDTH = 21;
var MAX_FULL_NAME_WIDTH = 26;
var ALL_COLUMNS = [TYPE, MODE, SIZE, CREATED];
var FULL_LIST_WIDTH = MIN_NAME_WIDTH + ALL_COLUMNS.reduce((sum, col) => sum + GAP.length + col.width, 0);
function shellWidth(width, directory) {
  const half = Math.max(1, Math.floor(width / 2));
  const spaceBesideList = width - 1 - FULL_LIST_WIDTH;
  return directory && spaceBesideList >= 20 ? Math.min(half, spaceBesideList) : half;
}
function field(text2, width, right = false) {
  if (width <= 0) return "";
  const clipped = truncateToWidth(text2, width);
  const padding = " ".repeat(Math.max(0, width - visibleWidth(clipped)));
  return right ? padding + clipped : clipped + padding;
}
function fileColumns(width) {
  const cells = Math.max(0, Math.trunc(width));
  const selected = /* @__PURE__ */ new Set();
  let remaining = cells - MIN_NAME_WIDTH;
  for (const column of [SIZE, CREATED, MODE, TYPE]) {
    const cost = GAP.length + column.width;
    if (remaining < cost) break;
    selected.add(column);
    remaining -= cost;
  }
  const columns = ALL_COLUMNS.filter((column) => selected.has(column));
  const available = cells - columns.reduce((total, column) => total + GAP.length + column.width, 0);
  const nameWidth = columns.length === ALL_COLUMNS.length ? Math.min(available, MAX_FULL_NAME_WIDTH) : available;
  const render = (name, value) => field(name, nameWidth) + columns.map((column) => GAP + field(value(column), column.width, column.right)).join("");
  return {
    header: render("Name", (column) => column.label),
    hasDetails: columns.length > 0,
    row: (name, details) => render(name, (column) => details?.[column.key] || "\u2014")
  };
}

// src/host.ts
import { randomInt } from "node:crypto";
import { encodeSixel } from "@oh-my-pi/pi-natives";
import { anchoredRows } from "@oh-my-pi/pi-tui/driver/images/anchor";
import { DEFAULT_CELL, fitImage } from "@oh-my-pi/pi-tui/driver/images/fit";
import { itermImage } from "@oh-my-pi/pi-tui/driver/images/iterm";
import { KITTY_MAX_ID, kittyDelete, kittyPlacementRows, kittyPlaceholderRows, kittyPlaceholdersFit, kittyPlaceholdersSupported, kittyTransmit, kittyVirtualPlace } from "@oh-my-pi/pi-tui/driver/images/kitty";
var ownedIds = /* @__PURE__ */ new Set();
function allocateId() {
  let id;
  do {
    id = randomInt(1, KITTY_MAX_ID + 1);
  } while (ownedIds.has(id));
  ownedIds.add(id);
  return id;
}
function imagesDisabled(env) {
  const value = env.PI_VIEW_IMAGES?.trim().toLowerCase();
  return value === "off" || value === "0" || value === "false";
}
function detectTerminalName(env) {
  const program = env.TERM_PROGRAM?.toLowerCase() ?? "";
  const term = env.TERM?.toLowerCase() ?? "";
  if (env.KITTY_WINDOW_ID || program === "kitty") return "kitty";
  if (env.GHOSTTY_RESOURCES_DIR || program === "ghostty" || term.includes("ghostty")) return "ghostty";
  if (env.WEZTERM_PANE || program === "wezterm") return "wezterm";
  if (env.ITERM_SESSION_ID || program === "iterm.app") return "iterm2";
  if (env.ALACRITTY_WINDOW_ID || program === "alacritty") return "alacritty";
  if (env.VSCODE_PID || program === "vscode") return "vscode";
  if (program === "warpterminal" || env.WARP_SESSION_ID || env.WARP_TERMINAL_SESSION_UUID) return "warp";
  if (env.WT_SESSION) return "windows-terminal";
  if (program === "apple_terminal") return "terminal.app";
  if (env.TERMINAL_EMULATOR === "jetbrains-jediterm") return "jetbrains";
  return env.TERM || "unknown";
}
function detectMultiplexer(env) {
  if (env.TMUX) return "tmux";
  if (env.STY) return "screen";
  if (env.ZELLIJ) return "zellij";
  return "none";
}
function capabilities(env = process.env) {
  const host = terminalCapabilities();
  const cell = host.cell ?? DEFAULT_CELL;
  const force = env.PI_FORCE_IMAGE_PROTOCOL?.trim().toLowerCase();
  const overrides = { kitty: "kitty", iterm: "iterm2", iterm2: "iterm2", sixel: "sixel", none: null, off: null, "0": null };
  let protocol = host.images === "iterm" ? "iterm2" : host.images;
  if (force && Object.hasOwn(overrides, force)) protocol = overrides[force];
  if (imagesDisabled(env)) protocol = null;
  const details = [
    "host: oh-my-pi",
    `terminal: ${detectTerminalName(env)}`,
    `multiplexer: ${host.multiplexer ?? detectMultiplexer(env)}`,
    `ssh: ${env.SSH_CONNECTION || env.SSH_CLIENT || env.SSH_TTY ? "yes" : "no"}`,
    `cell: ${cell.w}x${cell.h}px`
  ];
  if (force) details.push(`env: PI_FORCE_IMAGE_PROTOCOL=${force}`);
  details.push(imagesDisabled(env) ? `images: disabled (PI_VIEW_IMAGES=${env.PI_VIEW_IMAGES})` : `protocol: ${protocol ?? "none"}`);
  return { protocol, cellWidth: Math.max(1, cell.w), cellHeight: Math.max(1, cell.h), details };
}
function drawnAsCells(columns, rows) {
  return kittyPlaceholdersFit(columns, rows) && kittyPlaceholdersSupported(detectTerminalName(process.env), process.env);
}
function createTerminalImage(png, widthCells, heightCells, label) {
  const caps = capabilities();
  const host = terminalCapabilities();
  const maxColumns = Math.max(1, Math.floor(widthCells));
  const maxRows = Math.max(1, Math.floor(heightCells));
  const validPng = png.length >= 24 && png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) && png.toString("ascii", 12, 16) === "IHDR";
  const widthPx = validPng ? png.readUInt32BE(16) : maxColumns * caps.cellWidth;
  const heightPx = validPng ? png.readUInt32BE(20) : maxRows * caps.cellHeight;
  const box = fitImage(widthPx, heightPx, { maxColumns, maxRows }, { w: caps.cellWidth, h: caps.cellHeight });
  const imageId = caps.protocol === "kitty" ? allocateId() : void 0;
  const base64 = png.toString("base64");
  const fallback = `[image/png] ${label.replace(/[\x00-\x1f\x7f]/gu, " ").replace(/\s+/gu, " ").trim()}`;
  const placeholders = imageId !== void 0 && drawnAsCells(box.columns, box.rows);
  let transmitted = false;
  let disposed = false;
  let cached;
  return {
    imageId,
    columns: box.columns,
    rows: box.rows,
    render(width) {
      if (disposed) return [];
      if (!caps.protocol || width < box.columns) return [truncateToWidth(fallback, width, "")];
      if (cached) return cached;
      if (imageId !== void 0) {
        if (!transmitted) {
          writeTerminalSequence(kittyTransmit(base64, imageId, host.multiplexer));
          if (placeholders) writeTerminalSequence(kittyVirtualPlace({ id: imageId, placement: 1, columns: box.columns, rows: box.rows }, host.multiplexer));
          transmitted = true;
        }
        cached = placeholders ? kittyPlaceholderRows({ id: imageId, placement: 1, columns: box.columns, rows: box.rows }) : kittyPlacementRows({ id: imageId, widthPx, heightPx }, box.columns, box.rows, 1, host.multiplexer);
      } else if (caps.protocol === "iterm2") {
        cached = anchoredRows(itermImage(base64, box.columns, box.rows, host.multiplexer), box.rows);
      } else {
        const bg = host.background;
        const background = bg ? (bg.r & 255) << 16 | (bg.g & 255) << 8 | bg.b & 255 : host.dark ? 0 : 16777215;
        try {
          cached = anchoredRows(encodeSixel(png, box.widthPx, box.heightPx, background), box.rows);
        } catch {
          return [truncateToWidth(fallback, width, "")];
        }
      }
      return cached;
    },
    invalidate() {
      cached = void 0;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cached = void 0;
      if (imageId !== void 0) ownedIds.delete(imageId);
      if (imageId !== void 0 && transmitted) {
        try {
          writeTerminalSequence(kittyDelete(imageId, host.multiplexer));
        } catch {
        }
      }
    }
  };
}

// src/preview-images.ts
var PREFETCH_DELAY_MS = 150;
var PreviewImages = class {
  constructor(owner, theme) {
    this.owner = owner;
    this.theme = theme;
  }
  owner;
  theme;
  remoteAllowed = false;
  frames = /* @__PURE__ */ new Map();
  sources = /* @__PURE__ */ new Map();
  // Retain geometry after pixel-cache eviction so scrolling keeps block heights stable.
  dimensions = /* @__PURE__ */ new Map();
  jobs = Promise.resolve();
  requested = /* @__PURE__ */ new Set();
  used = /* @__PURE__ */ new Set();
  // Part of every frame's transform: a reload redraws all frames in place.
  revision = 0;
  prefetching;
  invalidate() {
    for (const frame of this.frames.values()) frame.component?.invalidate();
  }
  clearFrames() {
    this.cancelPrefetch();
    for (const frame of this.frames.values()) this.dropFrame(frame);
    this.frames.clear();
  }
  /** Forget everything about the previous document. */
  clear() {
    this.clearFrames();
    this.dropSources();
    this.dimensions.clear();
  }
  /** Read every image again, keeping the current pixels and heights until replacements arrive; heights only for `targets`, if given. */
  refresh(targets) {
    if (targets) {
      for (const target of this.dimensions.keys()) if (!targets.has(target)) this.dimensions.delete(target);
    }
    this.revision++;
    this.cancelPrefetch();
    this.dropSources();
  }
  put(target, image2) {
    this.sources.set(target, { abort: new AbortController(), image: image2 });
  }
  dropSources() {
    for (const source of this.sources.values()) source.abort.abort();
    this.sources.clear();
  }
  dropFrame(frame) {
    frame.abort.abort();
    frame.component?.dispose();
    frame.retired?.dispose();
  }
  beginRender() {
    this.requested.clear();
    this.used.clear();
  }
  /** Release whatever the finished render no longer shows. */
  endRender() {
    for (const [key, frame] of this.frames) if (!this.used.has(key)) {
      this.dropFrame(frame);
      this.frames.delete(key);
    }
    for (const [target, source] of this.sources) {
      if (source.promise && !this.requested.has(target)) {
        source.abort.abort();
        this.sources.delete(target);
      }
    }
  }
  inlineSize(target, width, maxRows, cap) {
    const image2 = this.dimensions.get(target);
    if (!image2 || !cap.protocol || width < 5 || !this.remoteAllowed && /^https?:\/\//i.test(target)) {
      return { widthPx: 1, rows: 1 };
    }
    const maxWidthPx = Math.min(4096, Math.max(1, Math.floor((width - 2) * cap.cellWidth)));
    const scale = Math.min(1, maxWidthPx / image2.width, maxRows * cap.cellHeight / image2.height);
    const pixelWidth = Math.max(1, Math.round(image2.width * scale));
    const pixelHeight = Math.max(1, Math.round(image2.height * scale));
    return {
      widthPx: Math.min(maxWidthPx, Math.floor(Math.ceil(pixelWidth / cap.cellWidth) * cap.cellWidth)),
      rows: Math.max(1, Math.min(maxRows, Math.ceil(pixelHeight / cap.cellHeight)))
    };
  }
  source(target) {
    const known = this.sources.get(target);
    if (known?.image) return Promise.resolve(known.image);
    if (known?.error) return Promise.reject(new Error(known.error));
    if (known?.promise) return known.promise;
    const source = { abort: new AbortController() };
    this.sources.set(target, source);
    const { signal: signal2 } = source.abort;
    const load = this.jobs.then(() => {
      signal2.throwIfAborted();
      return this.owner.load(target, signal2, false);
    });
    source.promise = load.then((image2) => {
      source.image = image2;
      source.promise = void 0;
      if (this.sources.get(target) === source) {
        const previous = this.dimensions.get(target);
        if (previous?.width !== image2.width || previous?.height !== image2.height) {
          this.dimensions.set(target, { width: image2.width, height: image2.height });
          this.owner.resized();
        }
      }
      const completed = [...this.sources].filter(([, entry]) => entry.image);
      for (const [key] of completed.slice(0, Math.max(0, completed.length - 4))) this.sources.delete(key);
      return image2;
    }, (error) => {
      source.error = safeText(error.message);
      source.promise = void 0;
      throw error;
    });
    this.jobs = source.promise.catch(() => {
    });
    return source.promise;
  }
  /** Rows for one image. `view` is set when the image has the whole body and accepts zoom and pan. */
  lines(target, band, view) {
    this.requested.add(target);
    const { width, fullRows, top, rows } = band;
    const cap = capabilities();
    const label = safeText(target.startsWith("data:") ? "embedded image" : target).replace(/[\n\t]/g, " ");
    const blank = Array(rows - 1).fill("");
    if (!cap.protocol || width < 5) return [truncateToWidth(this.theme.fg("muted", `[${label}] \u2014 terminal images unavailable; d: diagnostics`), width), ...blank];
    const key = [target, width, fullRows, top, rows, cap.protocol, cap.cellWidth, cap.cellHeight, !!view].join("|");
    const transform = `${this.revision}|${view ? `${view.zoom}|${view.actualSize}|${view.panX}|${view.panY}` : "fit"}`;
    this.used.add(key);
    let frame = this.frames.get(key);
    if (!frame) this.frames.set(key, frame = { abort: new AbortController() });
    if (frame.rendered !== transform && !frame.pending) this.startRender(key, frame, transform, target, label, band, cap, view);
    if (frame.component) {
      const lines = frame.component.render(width);
      const retired = frame.retired;
      if (retired) {
        frame.retired = void 0;
        queueMicrotask(() => retired.dispose());
      }
      return [...lines.slice(0, rows), ...Array(Math.max(0, rows - lines.length)).fill("")];
    }
    const status = frame.error ? ` \u2014 ${frame.error}` : " \u2014 loading\u2026";
    return [truncateToWidth(this.theme.fg("muted", `[${label}]${status}`.replace(/[\n\t]/g, " ")), width), ...blank];
  }
  rasterOptions({ width, fullRows, top, rows }, cap, view) {
    return {
      widthPx: Math.max(1, Math.floor((width - 2) * cap.cellWidth)),
      heightPx: Math.max(1, Math.floor(fullRows * cap.cellHeight)),
      zoom: view?.zoom ?? 1,
      actualSize: view?.actualSize ?? false,
      withoutEnlargement: !view,
      panX: view?.panX ?? 0.5,
      panY: view?.panY ?? 0.5,
      cropTopPx: Math.floor(top * cap.cellHeight),
      cropHeightPx: Math.max(1, Math.floor(rows * cap.cellHeight))
    };
  }
  startRender(key, frame, transform, target, label, band, cap, view) {
    this.cancelPrefetch();
    if (frame.error) this.owner.retrying(frame.error);
    frame.error = void 0;
    frame.pending = transform;
    const { signal: signal2 } = frame.abort;
    const revision = this.revision;
    const stale = () => signal2.aborted || revision !== this.revision;
    const options = this.rasterOptions(band, cap, view);
    void this.source(target).then((image2) => {
      if (!view) {
        const size = this.inlineSize(target, band.width, band.maxRows, cap);
        if (size.rows !== band.fullRows) return;
        options.widthPx = size.widthPx;
      }
      return renderRaster(image2, options, signal2);
    }).then((png) => {
      if (!png || stale()) return;
      const component = createTerminalImage(png, band.width - 2, band.rows, label);
      frame.retired?.dispose();
      frame.retired = frame.component;
      frame.component = component;
      frame.rendered = transform;
    }).catch((error) => {
      if (stale()) return;
      if (!frame.rendered?.startsWith(`${revision}|`)) {
        frame.component?.dispose();
        frame.component = void 0;
      }
      frame.error = safeText(error.message);
      frame.rendered = transform;
      this.owner.failed(frame.error);
    }).finally(() => {
      frame.pending = void 0;
      if (this.frames.get(key) === frame) this.owner.redraw();
    });
  }
  cancelPrefetch() {
    if (!this.prefetching || this.prefetching.done) return;
    clearTimeout(this.prefetching.timer);
    this.prefetching.abort.abort();
    this.prefetching = void 0;
  }
  /**
   * Once the visible image is settled, decode and fit the likely next ones.
   * Replies stay in the worker client's bounded cache, keyed by the bytes read,
   * so opening a neighbour still reads its current file. No targets: stop.
   */
  prefetch(targets, band) {
    if (!band || !targets.length) {
      this.cancelPrefetch();
      return;
    }
    const cap = capabilities();
    if (!cap.protocol || band.width < 5) return;
    for (const frame of this.frames.values()) if (frame.pending || !frame.component) return;
    const key = [...targets, band.width, band.rows, cap.cellWidth, cap.cellHeight, this.revision].join("\0");
    if (this.prefetching?.key === key) return;
    this.cancelPrefetch();
    const abort = new AbortController();
    const options = this.rasterOptions(band, cap, { zoom: 1, actualSize: false, panX: 0.5, panY: 0.5 });
    const next = { key, abort, done: false, timer: setTimeout(async () => {
      for (const target of targets) {
        try {
          await renderRaster(await this.owner.load(target, abort.signal, true), options, abort.signal, true);
        } catch {
          if (abort.signal.aborted) return;
        }
      }
      next.done = true;
    }, PREFETCH_DELAY_MS) };
    next.timer.unref();
    this.prefetching = next;
  }
};

// src/progressive-highlight.ts
var MAX_LINES = 100;
var MAX_CHARS = 4096;
var ProgressiveHighlight = class {
  rows = [];
  timer;
  constructor(source, language, theme, onChunk) {
    if (!language) return;
    const stream = new Highlighter(language);
    if (!stream.supported) return;
    let offset = 0;
    const advance = () => {
      const start = this.rows.length;
      const from = offset;
      let stopped = false;
      for (let count = 0; count < MAX_LINES && offset < source.length; count++) {
        const newline2 = source.indexOf("\n", offset);
        const end = newline2 < 0 ? source.length : newline2;
        if (end - offset > 2048) {
          stopped = true;
          break;
        }
        const next = newline2 < 0 ? end : end + 1;
        if (next - from > MAX_CHARS) break;
        offset = next;
      }
      if (offset > from) {
        for (const spans of stream.push(source.slice(from, offset))) this.rows.push(renderSpans(spans, theme));
      }
      if (offset === source.length) {
        for (const spans of stream.finish()) this.rows.push(renderSpans(spans, theme));
      }
      if (stopped || offset === source.length) this.timer = void 0;
      if (this.rows.length > start) onChunk(start, this.rows.length);
      if (this.timer) this.timer = setTimeout(advance, 1).unref();
    };
    this.timer = setTimeout(advance, 1).unref();
  }
  line(index) {
    return this.rows[index];
  }
  dispose() {
    clearTimeout(this.timer);
    this.timer = void 0;
  }
};

// src/watch.ts
import { unwatchFile, watchFile } from "node:fs";
function watchPath(path5, onChange) {
  let timer;
  const listener = () => {
    clearTimeout(timer);
    timer = setTimeout(onChange, 200);
  };
  watchFile(path5, { interval: 250 }, listener);
  return () => {
    unwatchFile(path5, listener);
    clearTimeout(timer);
  };
}

// src/emacs.ts
import { spawn as spawn2 } from "node:child_process";
function runEmacs(path5, command = "emacs") {
  const { promise, resolve: resolve6 } = Promise.withResolvers();
  const child = spawn2(command, ["-nw", path5], { stdio: "inherit" });
  child.once("error", (error) => resolve6(error.code === "ENOENT" ? "Emacs not found on PATH \u2014 install it (e.g. brew install emacs), then press e again" : `Emacs failed to start: ${error.message}`));
  child.once("exit", (code2, signal2) => resolve6(code2 === 0 ? void 0 : `Emacs exited with ${signal2 ?? `code ${code2}`}`));
  return promise;
}

// src/shell.ts
import { execFile as execFile3 } from "node:child_process";
import { promisify } from "node:util";
var execFileAsync = promisify(execFile3);
async function splitShell(pane, cwd, viewPath, columns) {
  const shell = process.env.SHELL || "/bin/sh";
  const args = [
    "split-window",
    "-h",
    "-l",
    String(columns),
    "-t",
    pane,
    "--",
    "/usr/bin/env",
    ...viewPath === void 0 ? ["-u", "VIEW_PATH"] : [`VIEW_PATH=${viewPath}`],
    `SHELL=${shell}`,
    shell,
    "-i"
  ];
  await execFileAsync("tmux", args.map((arg) => arg.endsWith(";") ? `${arg.slice(0, -1)}\\;` : arg), { cwd });
}

// src/shell-pane.ts
import { normalizePtyDimensions, PtySession } from "@oh-my-pi/pi-natives";

// node_modules/@oh-my-pi/pi-utils/src/vterm/buffer.ts
function defaultAttributes() {
  return {
    bold: false,
    dim: false,
    italic: false,
    underline: false,
    inverse: false,
    strikethrough: false,
    overline: false,
    fgMode: 0,
    fg: 0,
    bgMode: 0,
    bg: 0
  };
}
var DEFAULT_CELL_ATTRIBUTES = Object.freeze(defaultAttributes());
var sharedBlankCells = /* @__PURE__ */ new WeakMap();
function sharedBlankCell(attrs = DEFAULT_CELL_ATTRIBUTES) {
  if (!Object.isFrozen(attrs)) return Object.freeze({ chars: "", width: 1, attrs: Object.freeze({ ...attrs }) });
  let cell = sharedBlankCells.get(attrs);
  if (!cell) {
    cell = Object.freeze({ chars: "", width: 1, attrs });
    sharedBlankCells.set(attrs, cell);
  }
  return cell;
}
var BufferCell = class {
  #cell = sharedBlankCell();
  /** Reuses this object for another grid cell. */
  setFrom(cell) {
    this.#cell = cell;
    return this;
  }
  /** Returns the grapheme stored in this cell. */
  getChars() {
    return this.#cell.chars;
  }
  /** Returns the cell width, with zero denoting a wide-cell continuation. */
  getWidth() {
    return this.#cell.width;
  }
  /** Returns the packed foreground palette index or RGB value. */
  getFgColor() {
    return this.#cell.attrs.fg;
  }
  /** Returns the packed background palette index or RGB value. */
  getBgColor() {
    return this.#cell.attrs.bg;
  }
  /** Reports bold rendition. */
  isBold() {
    return Number(this.#cell.attrs.bold);
  }
  /** Reports dim rendition. */
  isDim() {
    return Number(this.#cell.attrs.dim);
  }
  /** Reports italic rendition. */
  isItalic() {
    return Number(this.#cell.attrs.italic);
  }
  /** Reports underline rendition. */
  isUnderline() {
    return Number(this.#cell.attrs.underline);
  }
  /** Reports inverse rendition. */
  isInverse() {
    return Number(this.#cell.attrs.inverse);
  }
  /** Reports strikethrough rendition. */
  isStrikethrough() {
    return Number(this.#cell.attrs.strikethrough);
  }
  /** Reports overline rendition. */
  isOverline() {
    return Number(this.#cell.attrs.overline);
  }
  /** Reports a true-color foreground. */
  isFgRGB() {
    return this.#cell.attrs.fgMode === 2;
  }
  /** Reports a true-color background. */
  isBgRGB() {
    return this.#cell.attrs.bgMode === 2;
  }
  /** Reports a palette foreground. */
  isFgPalette() {
    return this.#cell.attrs.fgMode === 1;
  }
  /** Reports a palette background. */
  isBgPalette() {
    return this.#cell.attrs.bgMode === 1;
  }
};
var BufferLine = class {
  cells;
  isWrapped = false;
  constructor(columns, attrs = DEFAULT_CELL_ATTRIBUTES) {
    const blank = sharedBlankCell(attrs);
    this.cells = Array.from({ length: columns }, () => blank);
  }
  /** Number of grid columns in the line. */
  get length() {
    return this.cells.length;
  }
  /** Reads a cell, optionally reusing the caller's object. */
  getCell(column, cell = new BufferCell()) {
    const value = this.cells[column];
    return value ? cell.setFrom(value) : void 0;
  }
  /** Converts a column range to text. */
  translateToString(trimRight = false, startColumn = 0, endColumn = this.cells.length) {
    const start = Math.max(0, startColumn);
    let end = Math.min(endColumn, this.cells.length);
    if (trimRight) {
      while (end > start && !this.cells[end - 1].chars) end--;
    }
    let text2 = "";
    for (let column = start; column < end; column++) {
      const cell = this.cells[column];
      if (cell.width !== 0) text2 += cell.chars || " ";
    }
    return text2;
  }
};
var BufferView = class {
  constructor(state) {
    this.state = state;
  }
  state;
  /** Number of physical lines, including scrollback. */
  get length() {
    return this.state().lines.length;
  }
  /** First row of the live screen in the full buffer. */
  get baseY() {
    return this.state().baseY;
  }
  /** First row currently exposed by the viewport. */
  get viewportY() {
    return this.state().viewportY;
  }
  /** Cursor column in the live screen. */
  get cursorX() {
    return this.state().cursorX;
  }
  /** Cursor row in the live screen. */
  get cursorY() {
    return this.state().cursorY;
  }
  /** Reads a physical buffer line. */
  getLine(row) {
    return this.state().lines[row];
  }
  /** Creates a reusable empty cell readback object. */
  getNullCell() {
    return new BufferCell();
  }
};

// node_modules/@oh-my-pi/pi-utils/src/graphemes.ts
var segmenter;
function segmentGraphemes(text2) {
  return (segmenter ??= new Intl.Segmenter()).segment(text2);
}

// node_modules/@oh-my-pi/pi-utils/src/vterm/terminal.ts
function createState(columns, rows) {
  return {
    lines: Array.from({ length: rows }, () => new BufferLine(columns)),
    baseY: 0,
    viewportY: 0,
    cursorX: 0,
    cursorY: 0
  };
}
function sameAttributes(a, b) {
  return a.bold === b.bold && a.dim === b.dim && a.italic === b.italic && a.underline === b.underline && a.inverse === b.inverse && a.strikethrough === b.strikethrough && a.overline === b.overline && a.fgMode === b.fgMode && a.fg === b.fg && a.bgMode === b.bgMode && a.bg === b.bg;
}
function parseCsiParams(body) {
  const params = [];
  let value = 0;
  for (let index = 0; index < body.length; index++) {
    const code2 = body.charCodeAt(index);
    if (code2 >= 48 && code2 <= 57) value = value * 10 + (code2 - 48);
    else if (code2 === 59 || code2 === 58) {
      params.push(value);
      value = 0;
    } else return null;
  }
  params.push(value);
  return params;
}
var Terminal = class {
  /** Current terminal column count. */
  cols;
  /** Current terminal row count. */
  rows;
  /** Normal, alternate, and active buffer views. */
  buffer;
  /** Currently active input modes. */
  modes = { applicationCursorKeysMode: false };
  #scrollback;
  #convertEol;
  #normal;
  #alternate;
  #active;
  #usingAlternate = false;
  // Renditions are immutable and shared by every cell printed with them;
  // SGR builds a new frozen object instead of mutating this one.
  #attrs = DEFAULT_CELL_ATTRIBUTES;
  // Frozen printable-ASCII cells for #attrs, indexed by char code - 0x20.
  #asciiCells = [];
  #asciiCellsAttrs;
  #scrollTop = 0;
  #scrollBottom;
  #originMode = false;
  #autowrap = true;
  #insertMode = false;
  #pendingWrap = false;
  #saved;
  #alternateSaved;
  #state = "ground";
  #sequence = "";
  #stringEscape = false;
  #decoder = new TextDecoder();
  #dataListeners = /* @__PURE__ */ new Set();
  #disposed = false;
  constructor(options = {}) {
    this.cols = Math.max(2, Math.floor(options.cols ?? 80));
    this.rows = Math.max(1, Math.floor(options.rows ?? 24));
    this.#scrollback = Math.max(0, Math.floor(options.scrollback ?? 1e3));
    this.#convertEol = options.convertEol ?? false;
    this.#scrollBottom = this.rows - 1;
    this.#normal = createState(this.cols, this.rows);
    this.#alternate = createState(this.cols, this.rows);
    this.#active = this.#normal;
    const normal = new BufferView(() => this.#normal);
    const alternate = new BufferView(() => this.#alternate);
    const thisTerminal = this;
    this.buffer = {
      get active() {
        return thisTerminal.#usingAlternate ? alternate : normal;
      },
      normal,
      alternate
    };
  }
  /** Parses terminal output and invokes the callback after the write is committed. */
  write(data, callback) {
    if (this.#disposed) return;
    const text2 = typeof data === "string" ? data : this.#decoder.decode(data, { stream: true });
    this.#parse(text2);
    if (callback) queueMicrotask(callback);
  }
  /**
   * Drops the normal buffer's scrollback rows, leaving the screen, the cursor and the parser
   * mid-sequence as they are. Not in xterm: a reader that copies rows out as they scroll off the
   * screen calls it to keep the buffer from trimming rows it has not read.
   */
  discardScrollback() {
    const normal = this.#normal;
    if (normal.baseY === 0) return;
    normal.lines = normal.lines.slice(normal.baseY);
    normal.baseY = 0;
    normal.viewportY = 0;
  }
  /** Changes the terminal grid and reflows wrapped normal-buffer lines. */
  resize(columns, rows) {
    if (this.#disposed) return;
    const nextColumns = Math.max(2, Math.floor(columns));
    const nextRows = Math.max(1, Math.floor(rows));
    if (nextColumns === this.cols && nextRows === this.rows) return;
    this.#normal = this.#reflow(this.#normal, nextColumns, nextRows, true);
    this.#alternate = this.#reflow(this.#alternate, nextColumns, nextRows, false);
    this.cols = nextColumns;
    this.rows = nextRows;
    this.#scrollTop = 0;
    this.#scrollBottom = nextRows - 1;
    this.#active = this.#usingAlternate ? this.#alternate : this.#normal;
    this.#pendingWrap = this.#active.cursorX >= this.cols;
  }
  /** Subscribes to terminal-generated input replies. */
  onData(listener) {
    this.#dataListeners.add(listener);
    return { dispose: () => this.#dataListeners.delete(listener) };
  }
  /** Releases parser state and event listeners. */
  dispose() {
    this.#disposed = true;
    this.#dataListeners.clear();
  }
  #emitData(data) {
    for (const listener of this.#dataListeners) listener(data);
  }
  #parse(text2) {
    const length = text2.length;
    let index = 0;
    while (index < length) {
      if (this.#state === "ground") {
        let end = index;
        while (end < length) {
          const code3 = text2.charCodeAt(end);
          if (code3 < 32 || code3 === 127) break;
          end++;
        }
        if (end > index) {
          this.#printRun(text2, index, end);
          index = end;
          continue;
        }
        const char2 = text2[index];
        index++;
        if (char2 === "\x1B") this.#state = "escape";
        else this.#handleControl(char2);
        continue;
      }
      const code2 = text2.codePointAt(index);
      const char = code2 > 65535 ? text2.slice(index, index + 2) : text2[index];
      index += char.length;
      if (this.#state === "string") {
        if (this.#stringEscape && char === "\\") {
          this.#state = "ground";
          this.#stringEscape = false;
        } else if (char === "\x07") {
          this.#state = "ground";
          this.#stringEscape = false;
        } else {
          this.#stringEscape = char === "\x1B";
        }
        continue;
      }
      if (this.#state === "escape") {
        this.#handleEscape(char);
        continue;
      }
      if (char >= "@" && char <= "~") {
        this.#handleCsi(this.#sequence, char);
        this.#sequence = "";
        this.#state = "ground";
      } else if (char === "\x1B") {
        this.#state = "escape";
        this.#sequence = "";
      } else {
        this.#sequence += char;
      }
    }
  }
  /**
   * Prints a run of non-control text. Printable ASCII is one cell wide and
   * every boundary between two ASCII characters is a grapheme break, so ASCII
   * stretches skip segmentation; the last ASCII character before non-ASCII text
   * may start a cluster (combining mark, keycap) and goes to the segmenter.
   */
  #printRun(text2, start, end) {
    let index = start;
    while (index < end) {
      let asciiEnd = index;
      while (asciiEnd < end && text2.charCodeAt(asciiEnd) < 128) asciiEnd++;
      if (asciiEnd < end && asciiEnd > index) asciiEnd--;
      for (; index < asciiEnd; index++) this.#putAscii(text2.charCodeAt(index));
      if (index >= end) return;
      let clusterEnd = index + 1;
      while (clusterEnd < end && !(text2.charCodeAt(clusterEnd) < 128 && text2.charCodeAt(clusterEnd - 1) < 128)) {
        clusterEnd++;
      }
      for (const part of segmentGraphemes(text2.slice(index, clusterEnd))) this.#print(part.segment);
      index = clusterEnd;
    }
  }
  #handleControl(char) {
    switch (char) {
      case "\b":
        this.#active.cursorX = Math.max(0, this.#active.cursorX - 1);
        this.#pendingWrap = false;
        break;
      case "	": {
        const stop2 = Math.min(this.cols - 1, (Math.floor(this.#active.cursorX / 8) + 1) * 8);
        this.#active.cursorX = stop2;
        this.#pendingWrap = false;
        break;
      }
      case "\n":
      case "\v":
      case "\f":
        if (this.#convertEol) this.#active.cursorX = 0;
        this.#lineFeed(false);
        break;
      case "\r":
        this.#active.cursorX = 0;
        this.#pendingWrap = false;
        break;
    }
  }
  #handleEscape(char) {
    this.#state = "ground";
    switch (char) {
      case "[":
        this.#state = "csi";
        this.#sequence = "";
        break;
      case "]":
      case "P":
      case "_":
      case "^":
        this.#state = "string";
        this.#stringEscape = false;
        break;
      case "7":
        this.#saveCursor();
        break;
      case "8":
        this.#restoreCursor();
        break;
      case "D":
        this.#lineFeed(false);
        break;
      case "E":
        this.#active.cursorX = 0;
        this.#lineFeed(false);
        break;
      case "M":
        this.#reverseIndex();
        break;
      case "c":
        this.#reset();
        break;
    }
  }
  /**
   * Dispatches a CSI sequence on its whole identifier (private prefix,
   * intermediates, final), dropping the ones without a handler as xterm does:
   * `CSI < u` pops the kitty keyboard stack rather than restoring the cursor,
   * `CSI > 4;1 m` sets modifyOtherKeys rather than SGR, and `CSI 0 SP q` sets
   * the cursor shape rather than anything this buffer models.
   */
  #handleCsi(raw, final) {
    const marker = raw.charCodeAt(0);
    const prefixed = marker >= 60 && marker <= 63;
    const params = parseCsiParams(prefixed ? raw.slice(1) : raw);
    if (!params) return;
    const first = params[0] ?? 0;
    if (prefixed) {
      if (marker !== 63) return;
      switch (final) {
        case "h":
        case "l":
          this.#setModes(params, true, final === "h");
          break;
        // DECSED/DECSEL: no cell is ever protected, so selective erase is plain erase.
        case "J":
          this.#eraseDisplay(first);
          break;
        case "K":
          this.#eraseLine(first);
          break;
      }
      return;
    }
    const amount = Math.max(1, first);
    switch (final) {
      case "A":
        this.#moveVertical(-amount);
        break;
      case "B":
      case "e":
        this.#moveVertical(amount);
        break;
      case "C":
      case "a":
        this.#active.cursorX = Math.min(this.cols - 1, this.#active.cursorX + amount);
        this.#pendingWrap = false;
        break;
      case "D":
        this.#active.cursorX = Math.max(0, this.#active.cursorX - amount);
        this.#pendingWrap = false;
        break;
      case "E":
        this.#moveVertical(amount);
        this.#active.cursorX = 0;
        break;
      case "F":
        this.#moveVertical(-amount);
        this.#active.cursorX = 0;
        break;
      case "G":
      case "`":
        this.#active.cursorX = Math.min(this.cols - 1, Math.max(0, amount - 1));
        this.#pendingWrap = false;
        break;
      case "H":
      case "f":
        this.#setCursor((params[0] || 1) - 1, (params[1] || 1) - 1);
        break;
      case "d":
        this.#setCursor((first || 1) - 1, this.#active.cursorX);
        break;
      case "J":
        this.#eraseDisplay(first);
        break;
      case "K":
        this.#eraseLine(first);
        break;
      case "L":
        this.#insertLines(amount);
        break;
      case "M":
        this.#deleteLines(amount);
        break;
      case "@":
        this.#insertCells(amount);
        break;
      case "P":
        this.#deleteCells(amount);
        break;
      case "X":
        this.#eraseCells(amount);
        break;
      case "S":
        for (let index = 0; index < amount; index++) this.#scrollUp();
        break;
      case "T":
        for (let index = 0; index < amount; index++) this.#scrollDown();
        break;
      case "m":
        this.#setRendition(params);
        break;
      case "r":
        this.#setScrollRegion(params);
        break;
      case "s":
        this.#saveCursor();
        break;
      case "u":
        this.#restoreCursor();
        break;
      case "h":
      case "l":
        this.#setModes(params, false, final === "h");
        break;
      case "n":
        if (first === 6) this.#emitData(`\x1B[${this.#active.cursorY + 1};${this.#active.cursorX + 1}R`);
        break;
      case "c":
        this.#emitData("\x1B[?1;2c");
        break;
    }
  }
  #print(grapheme) {
    const width = Bun.stringWidth(grapheme);
    if (width === 0) {
      this.#appendCombining(grapheme);
      return;
    }
    const cellWidth = Math.min(2, width);
    this.#placeCell(Object.freeze({ chars: grapheme, width: cellWidth, attrs: this.#attrs }), cellWidth);
  }
  #putAscii(code2) {
    if (this.#asciiCellsAttrs !== this.#attrs) {
      this.#asciiCells = [];
      this.#asciiCellsAttrs = this.#attrs;
    }
    const slot = code2 - 32;
    let cell = this.#asciiCells[slot];
    if (!cell) {
      cell = Object.freeze({ chars: String.fromCharCode(code2), width: 1, attrs: this.#attrs });
      this.#asciiCells[slot] = cell;
    }
    this.#placeCell(cell, 1);
  }
  #placeCell(cell, width) {
    if (this.#pendingWrap || width === 2 && this.#active.cursorX === this.cols - 1) {
      if (!this.#autowrap) {
        this.#active.cursorX = this.cols - width;
      } else {
        this.#lineFeed(true);
        this.#active.cursorX = 0;
      }
    }
    const line = this.#currentLine();
    const column = Math.min(this.#active.cursorX, this.cols - 1);
    if (this.#insertMode) this.#shiftCells(line, column, width);
    this.#clearWideAt(line, column);
    line.cells[column] = cell;
    if (width === 2 && column + 1 < this.cols) {
      line.cells[column + 1] = Object.freeze({ chars: "", width: 0, attrs: cell.attrs });
    }
    this.#active.cursorX = column + width;
    this.#pendingWrap = this.#active.cursorX >= this.cols;
  }
  #appendCombining(mark) {
    let column = this.#active.cursorX - 1;
    let row = this.#active.baseY + this.#active.cursorY;
    if (column < 0 && row > 0) {
      row -= 1;
      column = this.cols - 1;
    }
    const line = this.#active.lines[row];
    if (!line) return;
    while (column >= 0 && line.cells[column]?.width === 0) column--;
    const cell = line.cells[column];
    if (cell?.chars)
      line.cells[column] = Object.freeze({ chars: cell.chars + mark, width: cell.width, attrs: cell.attrs });
  }
  #lineFeed(wrapped) {
    this.#pendingWrap = false;
    if (this.#active.cursorY === this.#scrollBottom) {
      this.#scrollUp();
    } else if (this.#active.cursorY < this.rows - 1) {
      this.#active.cursorY += 1;
    }
    if (wrapped) this.#currentLine().isWrapped = true;
  }
  #scrollUp() {
    const top = this.#active.baseY + this.#scrollTop;
    const bottom = this.#active.baseY + this.#scrollBottom;
    if (this.#scrollTop === 0 && this.#scrollBottom === this.rows - 1 && !this.#usingAlternate) {
      const followedBottom = this.#active.viewportY === this.#active.baseY;
      this.#active.lines.push(new BufferLine(this.cols, this.#attrs));
      const capacity = this.rows + this.#scrollback;
      if (this.#active.lines.length > capacity) this.#active.lines.splice(0, this.#active.lines.length - capacity);
      this.#active.baseY = Math.max(0, this.#active.lines.length - this.rows);
      if (followedBottom) this.#active.viewportY = this.#active.baseY;
      else this.#active.viewportY = Math.min(this.#active.viewportY, this.#active.baseY);
      return;
    }
    this.#active.lines.splice(top, 1);
    this.#active.lines.splice(bottom, 0, new BufferLine(this.cols, this.#attrs));
  }
  #scrollDown() {
    const top = this.#active.baseY + this.#scrollTop;
    const bottom = this.#active.baseY + this.#scrollBottom;
    this.#active.lines.splice(bottom, 1);
    this.#active.lines.splice(top, 0, new BufferLine(this.cols, this.#attrs));
  }
  #reverseIndex() {
    if (this.#active.cursorY === this.#scrollTop) this.#scrollDown();
    else this.#active.cursorY = Math.max(this.#scrollTop, this.#active.cursorY - 1);
    this.#pendingWrap = false;
  }
  #currentLine() {
    return this.#active.lines[this.#active.baseY + this.#active.cursorY];
  }
  #moveVertical(delta) {
    const top = this.#originMode ? this.#scrollTop : 0;
    const bottom = this.#originMode ? this.#scrollBottom : this.rows - 1;
    this.#active.cursorY = Math.min(bottom, Math.max(top, this.#active.cursorY + delta));
    this.#pendingWrap = false;
  }
  #setCursor(row, column) {
    const top = this.#originMode ? this.#scrollTop : 0;
    const bottom = this.#originMode ? this.#scrollBottom : this.rows - 1;
    this.#active.cursorY = Math.min(bottom, Math.max(top, row + top));
    this.#active.cursorX = Math.min(this.cols - 1, Math.max(0, column));
    this.#pendingWrap = false;
  }
  #eraseDisplay(mode) {
    if (mode === 3 && !this.#usingAlternate) {
      this.#active.lines = this.#active.lines.slice(this.#active.baseY);
      this.#active.baseY = 0;
      this.#active.viewportY = 0;
      return;
    }
    if (mode === 2) {
      for (let row = 0; row < this.rows; row++)
        this.#active.lines[this.#active.baseY + row] = new BufferLine(this.cols, this.#attrs);
      return;
    }
    if (mode === 0) {
      this.#eraseRange(this.#currentLine(), this.#active.cursorX, this.cols);
      for (let row = this.#active.cursorY + 1; row < this.rows; row++)
        this.#active.lines[this.#active.baseY + row] = new BufferLine(this.cols, this.#attrs);
    } else if (mode === 1) {
      for (let row = 0; row < this.#active.cursorY; row++)
        this.#active.lines[this.#active.baseY + row] = new BufferLine(this.cols, this.#attrs);
      this.#eraseRange(this.#currentLine(), 0, this.#active.cursorX + 1);
    }
  }
  #eraseLine(mode) {
    const line = this.#currentLine();
    if (mode === 0) this.#eraseRange(line, this.#active.cursorX, this.cols);
    else if (mode === 1) this.#eraseRange(line, 0, this.#active.cursorX + 1);
    else if (mode === 2) this.#eraseRange(line, 0, this.cols);
  }
  #eraseRange(line, start, end) {
    const blank = sharedBlankCell(this.#attrs);
    for (let column = Math.max(0, start); column < Math.min(this.cols, end); column++) line.cells[column] = blank;
    this.#repairWideCells(line);
  }
  #insertLines(count) {
    if (this.#active.cursorY < this.#scrollTop || this.#active.cursorY > this.#scrollBottom) return;
    const start = this.#active.baseY + this.#active.cursorY;
    const bottom = this.#active.baseY + this.#scrollBottom;
    for (let index = 0; index < Math.min(count, bottom - start + 1); index++) {
      this.#active.lines.splice(bottom, 1);
      this.#active.lines.splice(start, 0, new BufferLine(this.cols, this.#attrs));
    }
  }
  #deleteLines(count) {
    if (this.#active.cursorY < this.#scrollTop || this.#active.cursorY > this.#scrollBottom) return;
    const start = this.#active.baseY + this.#active.cursorY;
    const bottom = this.#active.baseY + this.#scrollBottom;
    for (let index = 0; index < Math.min(count, bottom - start + 1); index++) {
      this.#active.lines.splice(start, 1);
      this.#active.lines.splice(bottom, 0, new BufferLine(this.cols, this.#attrs));
    }
  }
  #insertCells(count) {
    const line = this.#currentLine();
    this.#shiftCells(line, this.#active.cursorX, count);
    this.#repairWideCells(line);
  }
  #shiftCells(line, column, count) {
    const blank = sharedBlankCell(this.#attrs);
    const blanks = Array.from({ length: Math.min(count, this.cols) }, () => blank);
    line.cells.splice(column, 0, ...blanks);
    line.cells.length = this.cols;
  }
  #deleteCells(count) {
    const line = this.#currentLine();
    line.cells.splice(this.#active.cursorX, count);
    const blank = sharedBlankCell(this.#attrs);
    while (line.cells.length < this.cols) line.cells.push(blank);
    this.#repairWideCells(line);
  }
  #eraseCells(count) {
    this.#eraseRange(this.#currentLine(), this.#active.cursorX, this.#active.cursorX + count);
  }
  #clearWideAt(line, column) {
    const width = line.cells[column]?.width;
    if (width === 0 && column > 0) line.cells[column - 1] = sharedBlankCell(this.#attrs);
    if (width === 2 && column + 1 < this.cols) line.cells[column + 1] = sharedBlankCell(this.#attrs);
  }
  #repairWideCells(line) {
    for (let column = 0; column < this.cols; column++) {
      const cell = line.cells[column];
      if (cell.width === 0 && (column === 0 || line.cells[column - 1]?.width !== 2))
        line.cells[column] = sharedBlankCell(this.#attrs);
      if (cell.width === 2 && (column === this.cols - 1 || line.cells[column + 1]?.width !== 0))
        line.cells[column] = sharedBlankCell(this.#attrs);
    }
  }
  #setRendition(values) {
    const params = values.length === 0 ? [0] : values;
    const attrs = { ...this.#attrs };
    for (let index = 0; index < params.length; index++) {
      const code2 = params[index] ?? 0;
      if (code2 === 0) Object.assign(attrs, DEFAULT_CELL_ATTRIBUTES);
      else if (code2 === 1) attrs.bold = true;
      else if (code2 === 2) attrs.dim = true;
      else if (code2 === 3) attrs.italic = true;
      else if (code2 === 4 || code2 === 21) attrs.underline = true;
      else if (code2 === 7) attrs.inverse = true;
      else if (code2 === 9) attrs.strikethrough = true;
      else if (code2 === 22) {
        attrs.bold = false;
        attrs.dim = false;
      } else if (code2 === 23) attrs.italic = false;
      else if (code2 === 24) attrs.underline = false;
      else if (code2 === 27) attrs.inverse = false;
      else if (code2 === 29) attrs.strikethrough = false;
      else if (code2 === 53) attrs.overline = true;
      else if (code2 === 55) attrs.overline = false;
      else if (code2 >= 30 && code2 <= 37) {
        attrs.fgMode = 1;
        attrs.fg = code2 - 30;
      } else if (code2 >= 40 && code2 <= 47) {
        attrs.bgMode = 1;
        attrs.bg = code2 - 40;
      } else if (code2 >= 90 && code2 <= 97) {
        attrs.fgMode = 1;
        attrs.fg = code2 - 82;
      } else if (code2 >= 100 && code2 <= 107) {
        attrs.bgMode = 1;
        attrs.bg = code2 - 92;
      } else if (code2 === 39) attrs.fgMode = 0;
      else if (code2 === 49) attrs.bgMode = 0;
      else if (code2 === 38 || code2 === 48) {
        const foreground = code2 === 38;
        const mode = params[index + 1];
        if (mode === 5 && params[index + 2] !== void 0) {
          if (foreground) {
            attrs.fgMode = 1;
            attrs.fg = params[index + 2] & 255;
          } else {
            attrs.bgMode = 1;
            attrs.bg = params[index + 2] & 255;
          }
          index += 2;
        } else if (mode === 2 && params[index + 4] !== void 0) {
          const color = (params[index + 2] & 255) << 16 | (params[index + 3] & 255) << 8 | params[index + 4] & 255;
          if (foreground) {
            attrs.fgMode = 2;
            attrs.fg = color;
          } else {
            attrs.bgMode = 2;
            attrs.bg = color;
          }
          index += 4;
        }
      }
    }
    if (sameAttributes(attrs, this.#attrs)) return;
    this.#attrs = sameAttributes(attrs, DEFAULT_CELL_ATTRIBUTES) ? DEFAULT_CELL_ATTRIBUTES : Object.freeze(attrs);
  }
  #setScrollRegion(params) {
    const top = Math.max(0, (params[0] || 1) - 1);
    const bottom = Math.min(this.rows - 1, (params[1] || this.rows) - 1);
    if (top >= bottom) return;
    this.#scrollTop = top;
    this.#scrollBottom = bottom;
    this.#setCursor(0, 0);
  }
  #setModes(params, privateMode, enabled) {
    for (const mode of params) {
      if (!privateMode && mode === 4) this.#insertMode = enabled;
      else if (privateMode && mode === 1) this.modes.applicationCursorKeysMode = enabled;
      else if (privateMode && mode === 6) {
        this.#originMode = enabled;
        this.#setCursor(0, 0);
      } else if (privateMode && mode === 7) this.#autowrap = enabled;
      else if (privateMode && (mode === 47 || mode === 1047 || mode === 1049)) {
        if (enabled) this.#enterAlternate(mode === 1049);
        else this.#leaveAlternate(mode === 1049);
      } else if (privateMode && mode === 1048) {
        if (enabled) this.#saveCursor();
        else this.#restoreCursor();
      }
    }
  }
  #saveCursor() {
    this.#saved = { x: this.#active.cursorX, y: this.#active.cursorY, attrs: this.#attrs };
  }
  #restoreCursor() {
    if (!this.#saved) return;
    this.#active.cursorX = Math.min(this.cols - 1, this.#saved.x);
    this.#active.cursorY = Math.min(this.rows - 1, this.#saved.y);
    this.#attrs = this.#saved.attrs;
    this.#pendingWrap = false;
  }
  #enterAlternate(saveCursor) {
    if (this.#usingAlternate) return;
    if (saveCursor) this.#alternateSaved = { x: this.#normal.cursorX, y: this.#normal.cursorY, attrs: this.#attrs };
    this.#alternate = createState(this.cols, this.rows);
    this.#active = this.#alternate;
    this.#usingAlternate = true;
    this.#scrollTop = 0;
    this.#scrollBottom = this.rows - 1;
    this.#pendingWrap = false;
  }
  #leaveAlternate(restoreCursor) {
    if (!this.#usingAlternate) return;
    this.#active = this.#normal;
    this.#usingAlternate = false;
    if (restoreCursor && this.#alternateSaved) {
      this.#normal.cursorX = this.#alternateSaved.x;
      this.#normal.cursorY = this.#alternateSaved.y;
      this.#attrs = this.#alternateSaved.attrs;
    }
    this.#scrollTop = 0;
    this.#scrollBottom = this.rows - 1;
    this.#pendingWrap = false;
  }
  #reset() {
    this.#attrs = DEFAULT_CELL_ATTRIBUTES;
    this.#normal = createState(this.cols, this.rows);
    this.#alternate = createState(this.cols, this.rows);
    this.#usingAlternate = false;
    this.#active = this.#normal;
    this.#scrollTop = 0;
    this.#scrollBottom = this.rows - 1;
    this.#originMode = false;
    this.#autowrap = true;
    this.#insertMode = false;
    this.#pendingWrap = false;
    this.modes.applicationCursorKeysMode = false;
  }
  #reflow(state, columns, rows, retainHistory) {
    const absoluteCursor = state.baseY + state.cursorY;
    const groups = [];
    for (let row = 0; row < state.lines.length; row++) {
      const line = state.lines[row];
      if (!line.isWrapped || groups.length === 0) groups.push({ cells: [] });
      const group = groups.at(-1);
      const used = line.isWrapped || state.lines[row + 1]?.isWrapped ? line.cells.length : this.#usedColumns(line);
      if (row === absoluteCursor) group.cursorOffset = group.cells.length + state.cursorX;
      for (let column = 0; column < used; column++) group.cells.push(line.cells[column]);
    }
    const lines = [];
    let cursorAbsolute = 0;
    let cursorX = 0;
    for (const group of groups) {
      const start = lines.length;
      if (group.cells.length === 0) lines.push(new BufferLine(columns));
      else {
        let source = 0;
        while (source < group.cells.length) {
          const line = new BufferLine(columns);
          line.isWrapped = source > 0;
          let target = 0;
          while (source < group.cells.length && target < columns) {
            const cell = group.cells[source];
            if (cell.width === 0) {
              source++;
              continue;
            }
            if (cell.width === 2 && target === columns - 1) break;
            line.cells[target] = cell;
            if (cell.width === 2)
              line.cells[target + 1] = Object.freeze({ chars: "", width: 0, attrs: cell.attrs });
            target += cell.width;
            source += cell.width;
          }
          lines.push(line);
        }
      }
      if (group.cursorOffset !== void 0) {
        const offset = group.cursorOffset;
        const onBoundary = offset > 0 && offset % columns === 0;
        cursorAbsolute = start + Math.floor(offset / columns) - Number(onBoundary);
        cursorX = onBoundary ? columns - 1 : offset % columns;
      }
    }
    while (lines.length > rows && cursorAbsolute < lines.length - 1 && !lines.at(-1).isWrapped && this.#usedColumns(lines.at(-1)) === 0) {
      lines.pop();
    }
    while (lines.length < rows) lines.push(new BufferLine(columns));
    const capacity = rows + (retainHistory ? this.#scrollback : 0);
    const removed = Math.max(0, lines.length - capacity);
    if (removed > 0) lines.splice(0, removed);
    cursorAbsolute = Math.max(0, cursorAbsolute - removed);
    const baseY = Math.max(0, lines.length - rows);
    return {
      lines,
      baseY,
      viewportY: baseY,
      cursorX,
      cursorY: Math.min(rows - 1, Math.max(0, cursorAbsolute - baseY))
    };
  }
  #usedColumns(line) {
    for (let column = line.cells.length - 1; column >= 0; column--) {
      const cell = line.cells[column];
      if (cell.chars || cell.width === 0) return column + 1;
    }
    return 0;
  }
};

// src/shell-pane.ts
var RESET = "\x1B[0m";
var CURSOR_KEYS = { up: "A", down: "B", right: "C", left: "D", home: "H", end: "F" };
var NAMED_KEYS = {
  pageUp: "\x1B[5~",
  pageDown: "\x1B[6~",
  insert: "\x1B[2~",
  delete: "\x1B[3~",
  "shift+tab": "\x1B[Z",
  enter: "\r",
  tab: "	",
  space: " ",
  backspace: "\x7F",
  escape: "\x1B",
  f1: "\x1BOP",
  f2: "\x1BOQ",
  f3: "\x1BOR",
  f4: "\x1BOS",
  f5: "\x1B[15~",
  f6: "\x1B[17~",
  f7: "\x1B[18~",
  f8: "\x1B[19~",
  f9: "\x1B[20~",
  f10: "\x1B[21~",
  f11: "\x1B[23~",
  f12: "\x1B[24~",
  "ctrl+space": "\0",
  "ctrl+\\": "",
  "ctrl+]": "",
  "ctrl+^": "",
  "ctrl+_": ""
};
var KITTY_SEQUENCE = /^\x1b\[[\d;:]*[u~A-Z]$/;
function keyBytes(raw, applicationCursorKeys) {
  const key = keyOf(raw);
  if (!key) return KITTY_SEQUENCE.test(raw) ? "" : raw;
  if (key.kind === "release") return "";
  const cursor = CURSOR_KEYS[key.id];
  if (cursor) return applicationCursorKeys ? `\x1BO${cursor}` : `\x1B[${cursor}`;
  const named = NAMED_KEYS[key.id];
  if (named) return named;
  const ctrl = /^ctrl\+([a-z])$/.exec(key.id);
  if (ctrl) return String.fromCharCode(ctrl[1].charCodeAt(0) - 96);
  const alt = /^alt\+(.)$/.exec(key.id);
  if (alt) return `\x1B${key.text ?? alt[1]}`;
  if (key.text) return key.text;
  return KITTY_SEQUENCE.test(raw) ? "" : raw;
}
function colorCodes(codes, cell, foreground) {
  const rgb = foreground ? cell.isFgRGB() : cell.isBgRGB();
  const palette = foreground ? cell.isFgPalette() : cell.isBgPalette();
  if (!rgb && !palette) return;
  const color = foreground ? cell.getFgColor() : cell.getBgColor();
  codes.push(foreground ? 38 : 48);
  if (rgb) codes.push(2, color >> 16 & 255, color >> 8 & 255, color & 255);
  else codes.push(5, color);
}
function cellStyle(cell, cursor) {
  const codes = [];
  if (cell.isBold()) codes.push(1);
  if (cell.isDim()) codes.push(2);
  if (cell.isItalic()) codes.push(3);
  if (cell.isUnderline()) codes.push(4);
  if (Boolean(cell.isInverse()) !== cursor) codes.push(7);
  if (cell.isStrikethrough()) codes.push(9);
  if (cell.isOverline()) codes.push(53);
  colorCodes(codes, cell, true);
  colorCodes(codes, cell, false);
  return codes.length ? `\x1B[${codes.join(";")}m` : "";
}
function screenRows(terminal, focused, cursorVisible) {
  const buffer = terminal.buffer.active;
  const cell = buffer.getNullCell();
  const result = [];
  const cursorX = Math.min(buffer.cursorX, terminal.cols - 1);
  for (let row = 0; row < terminal.rows; row++) {
    const line = buffer.getLine(buffer.baseY + row);
    let out = "";
    let style;
    for (let column = 0; column < terminal.cols; ) {
      const current = line?.getCell(column, cell);
      if (!current) {
        out += " ";
        column++;
        continue;
      }
      const width = Math.max(1, current.getWidth());
      const cursor = focused && cursorVisible && row === buffer.cursorY && cursorX >= column && cursorX < column + width;
      const nextStyle = cellStyle(current, cursor);
      if (nextStyle !== style) {
        out += RESET + nextStyle;
        style = nextStyle;
      }
      const chars = current.getChars().replace(/[\x00-\x1f\x7f-\x9f]/g, "");
      out += chars || " ";
      column += width;
    }
    result.push(out + RESET);
  }
  return result;
}
function startShellPane(cwd, selected, cols, rows, redraw, onExit) {
  ({ cols, rows } = normalizePtyDimensions(cols, rows));
  const terminal = new Terminal({ cols, rows, scrollback: 0, allowProposedApi: true });
  const session = new PtySession();
  let disposed = false;
  let started = false;
  let pendingInput = "";
  let redrawTimer;
  let cursorVisible = true;
  let bracketedPaste = false;
  let state = "ground";
  let sequence = "";
  let stringKind = "";
  const finish = (message) => {
    if (disposed) return;
    dispose();
    onExit(message);
  };
  const send = (bytes) => {
    if (!bytes || disposed) return;
    if (!started) {
      pendingInput += bytes;
      return;
    }
    try {
      session.write(bytes);
    } catch (error) {
      finish(`Shell input failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
  terminal.onData(send);
  const parse2 = (chunk) => {
    let text2 = "";
    const flush = () => {
      if (text2) {
        terminal.write(text2);
        text2 = "";
      }
    };
    const finishString = (terminator) => {
      if (stringKind === "]" && (sequence === "10;?" || sequence === "11;?")) {
        flush();
        const color = sequence.startsWith("10;") ? "ffff/ffff/ffff" : "0000/0000/0000";
        send(`\x1B]${sequence.slice(0, 2)};rgb:${color}${terminator}`);
      }
      state = "ground";
      sequence = "";
    };
    for (const char of chunk) {
      if (state === "ground") {
        if (char === "\x1B") state = "escape";
        else text2 += char;
      } else if (state === "escape") {
        if (char === "[") {
          state = "csi";
          sequence = "";
        } else if (char === "]" || char === "P" || char === "_" || char === "^") {
          state = "string";
          stringKind = char;
          sequence = "";
        } else if (char === "\x1B") state = "escape";
        else {
          text2 += `\x1B${char}`;
          state = "ground";
        }
      } else if (state === "csi") {
        if (char === "\x1B") {
          state = "escape";
          sequence = "";
        } else if (char >= "@" && char <= "~") {
          if ((char === "h" || char === "l") && sequence.startsWith("?")) {
            const modes = sequence.slice(1).split(";");
            if (modes.includes("25")) cursorVisible = char === "h";
            if (modes.includes("2004")) bracketedPaste = char === "h";
          }
          if (char === "n" && sequence === "5") {
            flush();
            send("\x1B[0n");
          } else if (char === "c" && (sequence === ">" || sequence === ">0")) {
            flush();
            send("\x1B[>0;10;1c");
          } else {
            const bounded = "ST".includes(char) && /^[0-9]+(?:[;:][0-9;:]*)?$/.test(sequence) ? sequence.replace(/^[0-9]+/, (value) => String(Math.min(Number(value), terminal.rows))) : sequence;
            text2 += `\x1B[${bounded}${char}`;
          }
          sequence = "";
          state = "ground";
        } else if (sequence.length < 256) sequence += char;
        else {
          sequence = "";
          state = "ground";
        }
      } else if (state === "string") {
        if (char === "\x07") finishString("\x07");
        else if (char === "\x1B") state = "string-escape";
        else if (sequence.length < 64) sequence += char;
      } else if (char === "\\") finishString("\x1B\\");
      else {
        state = "string";
        if (sequence.length < 64) sequence += `\x1B${char}`;
      }
    }
    flush();
  };
  const scheduleRedraw = () => {
    if (redrawTimer || disposed) return;
    redrawTimer = setTimeout(() => {
      redrawTimer = void 0;
      if (!disposed) redraw();
    }, 16);
  };
  function dispose() {
    if (disposed) return;
    disposed = true;
    clearTimeout(redrawTimer);
    pendingInput = "";
    terminal.dispose();
    try {
      session.kill();
    } catch {
    }
  }
  const windows = process.platform === "win32";
  const shell = windows ? process.env.ComSpec || "cmd.exe" : process.env.SHELL || "/bin/sh";
  const env = { TERM: "xterm-256color" };
  if (selected !== void 0) env.VIEW_PATH = selected;
  const application = selected === void 0 ? windows ? shell : "/usr/bin/env" : shell;
  const args = selected === void 0 ? windows ? ["/d", "/v:off", "/s", "/c", 'set "VIEW_PATH=" & cmd.exe'] : ["-u", "VIEW_PATH", shell, "-i"] : windows ? [] : ["-i"];
  try {
    const run2 = session.startArgv({ application, args, cwd, env, cols, rows }, (error, chunk) => {
      if (disposed) return;
      if (error) {
        finish(`Shell output failed: ${error.message}`);
        return;
      }
      parse2(chunk);
      scheduleRedraw();
    }, (error) => {
      if (disposed) {
        try {
          session.kill();
        } catch {
        }
        return;
      }
      if (error) {
        finish(`Shell failed to start: ${error.message}`);
        return;
      }
      started = true;
      try {
        session.resize(cols, rows);
      } catch (error2) {
        finish(`Shell resize failed: ${error2 instanceof Error ? error2.message : String(error2)}`);
        return;
      }
      const input = pendingInput;
      pendingInput = "";
      send(input);
    });
    void run2.then(
      (result) => finish(result.exitCode === 0 ? void 0 : `Shell exited with code ${result.exitCode ?? "unknown"}`),
      (error) => finish(`Shell failed: ${error instanceof Error ? error.message : String(error)}`)
    );
  } catch (error) {
    queueMicrotask(() => finish(`Shell failed to start: ${error instanceof Error ? error.message : String(error)}`));
  }
  return {
    write(raw) {
      if (raw.startsWith("\x1B[200~") && raw.endsWith("\x1B[201~")) {
        send(bracketedPaste ? raw : raw.slice(6, -6));
      } else send(keyBytes(raw, terminal.modes.applicationCursorKeysMode));
    },
    resize(nextCols, nextRows) {
      if (disposed) return;
      if (nextCols !== cols || nextRows !== rows) {
        ({ cols: nextCols, rows: nextRows } = normalizePtyDimensions(nextCols, nextRows));
      }
      if (nextCols === cols && nextRows === rows) return;
      cols = nextCols;
      rows = nextRows;
      terminal.resize(cols, rows);
      if (started) {
        try {
          session.resize(cols, rows);
        } catch (error) {
          finish(`Shell resize failed: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    },
    render(focused) {
      return screenRows(terminal, focused, cursorVisible);
    },
    dispose
  };
}

// src/settings.ts
import { randomInt as randomInt2 } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir as homedir2 } from "node:os";
import { basename as basename2, dirname as dirname3, join as join3 } from "node:path";
var SAVE_DELAY_MS = 250;
var stateFile;
var pendingValue;
var saveTimer;
function getStateFile() {
  const root = process.env.XDG_CONFIG_HOME?.trim() || process.env.APPDATA?.trim() || join3(homedir2(), ".config");
  return stateFile ?? join3(root, "pi-view", "settings.json");
}
function readLineNumbers(file = getStateFile()) {
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8"));
    return parsed.lineNumbers === true;
  } catch {
    return false;
  }
}
function writeLineNumbers(file, value) {
  const directory = dirname3(file);
  mkdirSync(directory, { recursive: true });
  const temp = join3(directory, `.${basename2(file)}.${process.pid}.${randomInt2(1e9)}.tmp`);
  try {
    writeFileSync(temp, `${JSON.stringify({ lineNumbers: value })}
`);
    renameSync(temp, file);
  } finally {
    rmSync(temp, { force: true });
  }
}
function queueLineNumbersSave(value) {
  pendingValue = value;
  saveTimer ??= setTimeout(flushLineNumbersSave, SAVE_DELAY_MS);
  saveTimer.unref();
}
function flushLineNumbersSave() {
  const value = pendingValue;
  pendingValue = void 0;
  clearTimeout(saveTimer);
  saveTimer = void 0;
  if (value === void 0) return;
  try {
    writeLineNumbers(getStateFile(), value);
  } catch {
  }
}

// src/viewer.ts
var SYNC_HIGHLIGHT_LIMIT = 1e5;
var CHANGE_LETTERS = { modified: "M", added: "A", deleted: "D", renamed: "R", untracked: "?", conflicted: "U" };
var LANGUAGE_ALIASES = {
  ts: "typescript",
  mts: "typescript",
  cts: "typescript",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  jsx: "javascript",
  py: "python",
  pyi: "python",
  rs: "rust",
  rb: "ruby",
  sh: "bash",
  zsh: "bash",
  h: "c",
  cc: "cpp",
  cxx: "cpp",
  hpp: "cpp",
  hh: "cpp",
  kt: "kotlin",
  kts: "kotlin",
  cs: "csharp",
  fs: "fsharp",
  yml: "yaml",
  htm: "html",
  md: "markdown",
  mdx: "markdown",
  gql: "graphql",
  proto: "protobuf",
  tf: "hcl",
  ex: "elixir",
  exs: "elixir",
  erl: "erlang",
  hs: "haskell",
  ml: "ocaml",
  jl: "julia",
  ps1: "powershell",
  m: "objc",
  mm: "objc",
  sol: "solidity",
  sv: "verilog",
  mk: "make",
  patch: "diff"
};
function languageFromPath(path5) {
  const name = basename3(path5).toLowerCase();
  if (name === ".env" || name.startsWith(".env.")) return "env";
  if (name === "dockerfile" || name.startsWith("dockerfile.") || name === "containerfile") return "dockerfile";
  if (name === "cmakelists.txt") return "cmake";
  if (name === "makefile") return "make";
  const extension = extname3(name).slice(1);
  return Object.hasOwn(LANGUAGE_ALIASES, extension) ? LANGUAGE_ALIASES[extension] : extension || void 0;
}
function isGalleryEntry(entry) {
  return !entry.directory && isImagePath(entry.name);
}
function changedEntries({ files }, directory) {
  return files.flatMap((change) => {
    const name = relative3(directory, change.path);
    return name.startsWith(`..${sep3}`) ? [] : [{ name, path: change.path, directory: false, change }];
  });
}
function lastLine(units) {
  return units.length - (units.length > 1 && !units[units.length - 1].content ? 2 : 1);
}
function lineAtRow(units, row) {
  return Math.max(0, units.findLastIndex((unit) => unit.spans[0].row <= row));
}
function imageTargets(blocks) {
  return new Set(blocks.flatMap((block2) => block2.kind === "image" ? block2.target : block2.kind === "pie" && block2.pie ? pieImageTarget(block2.pie) : []));
}
var parsedUnits = /* @__PURE__ */ new WeakMap();
function markdownSourceUnits(block2) {
  const parsed = parsedUnits.get(block2);
  if (parsed) return parsed;
  const units = [];
  parsedUnits.set(block2, units);
  let content = "";
  const flush = () => {
    const text2 = content.replace(/\s+/g, " ").trim();
    if (text2) units.push(text2);
    content = "";
  };
  const walk = (tokens) => {
    for (const token of tokens) {
      if (token.type === "code") {
        flush();
        for (const line of token.text.split("\n")) {
          content = line;
          flush();
        }
      } else if (["br", "space", "hr", "html"].includes(token.type)) flush();
      else if (token.type === "list") {
        flush();
        for (const item of token.items) {
          walk(item.tokens);
          flush();
        }
      } else if (token.type === "table") {
        flush();
        for (const row of [token.header, ...token.rows]) {
          for (const cell of row) {
            walk(cell.tokens);
            flush();
          }
        }
      } else {
        if ("tokens" in token && Array.isArray(token.tokens)) walk(token.tokens);
        else if ("text" in token && typeof token.text === "string") content += token.text;
        if (token.type === "paragraph" || token.type === "heading" || token.type === "blockquote") flush();
      }
    }
  };
  for (const token of Tn(block2.text)) {
    walk([token]);
    flush();
  }
  return units;
}
var PreviewViewer = class {
  constructor(ui, theme, done, path5, options = {}) {
    this.ui = ui;
    this.theme = theme;
    this.done = done;
    this.options = options;
    this.path = path5;
    this.images = new PreviewImages({
      load: (target, signal2, retain) => {
        const page = this.document?.kind === "pdf" && /^pdf:(\d+)$/.exec(target);
        return page ? loadPdfPage(this.path, Number(page[1]), signal2) : loadImage(target, dirname4(this.path), this.images.remoteAllowed, signal2, retain);
      },
      redraw: () => this.redraw(),
      resized: () => {
        this.layout = void 0;
      },
      failed: (error) => {
        this.message = error;
      },
      retrying: (error) => {
        if (this.message === error) this.message = "";
      }
    }, theme);
    this.input.onSubmit = (value) => this.submitInput(value);
    if (options.initial === "help") this.panel = HELP;
    else if (options.initial === "diagnostics") void this.showDiagnostics();
    else void this.open(path5, { line: options.line });
  }
  ui;
  theme;
  done;
  options;
  document;
  loader = new AbortController();
  // The open whose content has not arrived yet; a refresh repeats it.
  pending;
  // Reading changes for `c`. Separate from the loader: a reload must not cancel the key.
  toggling = new AbortController();
  closed = false;
  loading = false;
  message = "";
  path;
  stopWatch;
  offset = 0;
  binaryRowBytes = 0;
  matchIndex;
  horizontal = 0;
  width = 80;
  bodyHeight = 20;
  directoryPageSize = 1;
  totalRows = 0;
  wrap = true;
  numbers = readLineNumbers();
  source = false;
  page = 1;
  pdfSource;
  pdfTextLoading;
  focusImage;
  zoom = 1;
  actualSize = false;
  panX = 0.5;
  panY = 0.5;
  remotePrompt = false;
  confirmDelete;
  panel;
  layout;
  highlighting;
  images;
  visibleImages = [];
  // Changes against HEAD, shown instead of the document; the document is absent for deleted files.
  diff;
  // 0-based source lines; the cursor end moves.
  selection;
  // The line an open asked for, marked until the next key.
  target;
  // The layout in which the selection or target was last brought into view.
  anchored;
  input = new LineInput();
  inputMode;
  query = "";
  filter = "";
  picker;
  fileDetails = /* @__PURE__ */ new WeakMap();
  readingDetails = false;
  gallery;
  parents = [];
  editorRunning = false;
  shellPane;
  shellFocused = false;
  focusPrefix = false;
  openingShellPane = false;
  _focused = true;
  get focused() {
    return this.options.isFocused?.() ?? this._focused;
  }
  set focused(value) {
    this._focused = value;
    this.input.focused = value && !!this.inputMode;
  }
  // External programs own all input until the terminal is handed back.
  get terminalBusy() {
    return this.editorRunning;
  }
  redraw(clearLayout = false) {
    if (clearLayout) {
      this.layout = void 0;
      this.matchIndex = void 0;
    }
    if (!this.closed) this.ui.requestRender();
  }
  invalidate() {
    this.layout = void 0;
    this.stopHighlighting();
    this.images.invalidate();
  }
  dispose() {
    if (this.closed) return;
    this.closed = true;
    this.shellPane?.dispose();
    this.shellPane = void 0;
    this.loader.abort();
    this.toggling.abort();
    this.stopWatching();
    this.stopHighlighting();
    flushLineNumbersSave();
    this.images.clear();
  }
  stopHighlighting() {
    this.highlighting?.run.dispose();
    this.highlighting = void 0;
  }
  /** Replace the content, keeping the current search match on the same text where it survives. */
  swap(change) {
    const match2 = this.matchIndex === void 0 ? void 0 : this.searchState().matches[this.matchIndex];
    change();
    this.pending = void 0;
    this.stopHighlighting();
    this.layout = void 0;
    this.matchIndex = void 0;
    if (this.selection) {
      const last = this.editable() && this.diff === void 0 ? lastLine(this.sourceUnits()) : -1;
      this.selection = last < 0 ? void 0 : { anchor: Math.min(last, this.selection.anchor), cursor: Math.min(last, this.selection.cursor) };
    }
    if (!match2) return;
    const { matches } = this.searchState();
    let nearest;
    let survives = false;
    let best = Infinity;
    for (const item of matches) {
      const same = item.at === match2.at && item.content === match2.content;
      if (survives && !same) continue;
      const distance = Math.abs(item.row - match2.row) + Math.abs(item.start - match2.start) / 1e6;
      if (same !== survives || distance < best) {
        best = distance;
        nearest = item;
        survives = same;
      }
    }
    if (!nearest) return;
    this.matchIndex = nearest.matchIndex;
    if (survives) this.offset = Math.max(0, this.offset + nearest.row - match2.row);
  }
  /**
   * Load `path`. A directory listing selects `select`, else the entry selected
   * before a reload, else the previously open path (the file or child directory
   * just left).
   */
  async open(path5, request2 = {}) {
    if (request2.reload && path5 === this.path && this.pending) request2 = this.pending;
    const { reload = false, select, filter = "", changes = false, diff = false, line } = request2;
    if (!reload) {
      this.pending = request2;
      this.toggling.abort();
    }
    this.loader.abort();
    const controller = this.loader = new AbortController();
    const { signal: signal2 } = controller;
    const keep = reload && (!!this.document || !!this.picker || this.diff !== void 0);
    const wantDiff = reload ? this.diff !== void 0 : diff;
    const wantChanges = reload ? !!this.picker?.changes : changes;
    const previous = select ?? (reload ? void 0 : this.path);
    if (path5 !== this.path) this.stopWatching();
    this.stopWatch ??= watchPath(path5, () => {
      if (!this.closed) void this.open(path5, { reload: true });
    });
    if (!keep) {
      this.loading = true;
      this.pdfSource = void 0;
      this.images.clear();
    }
    if (!reload) {
      this.document = void 0;
      this.picker = void 0;
      this.panel = void 0;
      this.diff = void 0;
      this.selection = void 0;
      this.target = void 0;
      this.binaryRowBytes = 0;
      this.offset = 0;
      this.horizontal = 0;
      this.source = false;
      this.page = 1;
      this.query = "";
      this.filter = filter;
      this.focusImage = void 0;
      this.images.remoteAllowed = false;
      this.resetZoom();
    }
    this.message = "";
    this.path = path5;
    this.redraw(!keep);
    try {
      const info = await stat2(path5).catch((error) => {
        if (!wantDiff || error.code !== "ENOENT") throw error;
        return void 0;
      });
      if (signal2.aborted) return;
      const submodule = wantDiff && !!info?.isDirectory() && !!await fileDiff(path5, signal2).catch(() => "");
      if (signal2.aborted) return;
      if (info?.isDirectory() && !submodule) {
        this.stopWatching();
        const changeSet = wantChanges ? await listChanges(path5, signal2) : void 0;
        const entries = changeSet ? changedEntries(changeSet, path5).slice(0, MAX_LIST_ENTRIES) : await listDirectory(path5);
        if (signal2.aborted) return;
        const selected = previous ?? this.filteredEntries()[this.picker?.selected ?? -1]?.path;
        this.toggling.abort();
        this.swap(() => {
          this.gallery = void 0;
          this.document = void 0;
          this.diff = void 0;
          this.picker = { directory: path5, entries, selected: 0, changes: !!changeSet };
          if (reload && select && !this.filteredEntries().some((entry) => entry.path === select)) this.filter = "";
          this.picker.selected = Math.max(0, this.filteredEntries().findIndex((entry) => entry.path === selected));
        });
        if (wantChanges && !changeSet) this.message = "Not inside a Git or Jujutsu repository";
        else if (entries.length >= MAX_LIST_ENTRIES) this.message = `Listing capped at ${MAX_LIST_ENTRIES} entries; open a specific path directly`;
      } else {
        const [loaded, compared] = await Promise.allSettled([loadDocument(path5, signal2), wantDiff ? fileDiff(path5, signal2) : ""]);
        if (signal2.aborted) return;
        const document = loaded.status === "fulfilled" ? loaded.value : void 0;
        const patch = compared.status === "fulfilled" ? compared.value : "";
        if (loaded.status === "rejected" && !patch) throw loaded.reason;
        this.swap(() => {
          this.document = document;
          if (!reload || !document || wantDiff && this.diff !== void 0) this.diff = patch || void 0;
          this.picker = void 0;
          this.images.refresh(document?.kind === "markdown" ? imageTargets(document.blocks) : void 0);
          if (document?.kind !== "markdown") this.focusImage = void 0;
          if (document?.kind === "image") this.images.put(path5, document.image);
          if (document?.kind === "pdf") {
            this.page = Math.min(line ?? this.page, document.pages);
            if (!capabilities().protocol) this.source = true;
            if (this.source) void this.loadPdfText();
            else this.pdfSource = void 0;
          } else if (line !== void 0 && (document?.kind === "text" || document?.kind === "markdown")) {
            this.source = document.kind === "markdown";
            this.target = line - 1;
          }
        });
        if (wantDiff && !patch) this.message = compared.status === "rejected" ? safeText(compared.reason.message) : "No changed lines to show; this is the file";
        if (document && !reload) this.options.onOpen?.(path5);
      }
    } catch (error) {
      if (!signal2.aborted) {
        this.message = safeText(error.message);
        const cause = error;
        if (cause.code === "ENOENT" && cause.path === path5) return "missing";
      }
    } finally {
      if (!signal2.aborted) {
        this.loading = false;
        this.redraw();
      }
    }
  }
  openParent(restore = false) {
    this.gallery = void 0;
    const parent = this.parents.pop();
    void this.open(restore && parent ? parent.directory : dirname4(this.path), { select: this.path, ...restore ? { filter: parent?.filter, changes: parent?.changes } : {} });
  }
  stopWatching() {
    this.stopWatch?.();
    this.stopWatch = void 0;
  }
  /** Switch between a file and its changes against HEAD. */
  async toggleDiff() {
    if (this.diff !== void 0) {
      if (this.document) {
        this.diff = void 0;
        this.offset = 0;
        this.redraw(true);
      } else {
        this.message = "Only the changes can be shown for this file";
        this.redraw();
      }
      return;
    }
    this.toggling.abort();
    const { signal: signal2 } = this.toggling = new AbortController();
    try {
      const patch = await fileDiff(this.path, signal2);
      if (signal2.aborted) return;
      this.message = patch ? "" : "No uncommitted text changes in this file";
      if (patch) {
        this.diff = patch;
        this.focusImage = void 0;
        this.offset = 0;
        this.horizontal = 0;
        this.redraw(true);
        return;
      }
    } catch (error) {
      if (signal2.aborted) return;
      this.message = safeText(error.message);
    }
    this.redraw();
  }
  resetZoom() {
    this.zoom = 1;
    this.actualSize = false;
    this.panX = 0.5;
    this.panY = 0.5;
  }
  async showDiagnostics() {
    const cap = capabilities();
    this.panel = ["omp-view diagnostics", "", ...cap.details, "", "Checking PDF tools\u2026"].join("\n");
    this.offset = 0;
    this.images.clearFrames();
    this.redraw(true);
    const panel = this.panel;
    const media = await mediaDiagnostics();
    if (!this.closed && this.panel === panel) {
      this.panel = ["omp-view diagnostics", "", ...cap.details, "", ...media, "", "Images: sharp, static first frame; maximum source raster 4096px/side", "HTML: source only; no webpage rendering or script execution", "Remote Markdown images: permission required", "Preview content: never added to model context", "", "q / Esc: back or close"].join("\n");
      this.redraw(true);
    }
  }
  imageMode() {
    return !this.panel && !this.picker && this.diff === void 0 && (!!this.focusImage || this.document?.kind === "image" || this.document?.kind === "pdf" && !this.source);
  }
  editable() {
    return !this.loading && !this.panel && !this.picker && !this.imageMode() && (this.document?.kind === "text" || this.document?.kind === "markdown");
  }
  mindmappable() {
    return this.options.onMindmap !== void 0 && !this.loading && !this.panel && !this.picker && !this.imageMode() && this.document?.kind === "markdown";
  }
  /** Runs the editor on the handed-over terminal; resolves with an error message, if any. */
  runEditor(path5) {
    return runEmacs(path5);
  }
  startShellPane = startShellPane;
  startEmbeddedShell(cwd, selected) {
    if (!this.shellPane) {
      const { columns, rows } = this.ui.size();
      try {
        this.shellPane = this.startShellPane(
          cwd,
          selected,
          shellWidth(columns, !!this.picker),
          Math.max(1, rows - 2),
          () => this.redraw(),
          (message) => {
            void this.shellEnded(message);
          }
        );
      } catch (error) {
        this.message = safeText(`Shell failed: ${error.message}`);
        this.redraw();
        return;
      }
    }
    this.shellFocused = true;
    this.redraw();
  }
  async shellEnded(message) {
    if (this.closed) return;
    const pane = this.shellPane;
    this.shellPane = void 0;
    this.shellFocused = false;
    this.focusPrefix = false;
    pane?.dispose();
    this.redraw();
    if (!this.editorRunning && !this.loading) {
      const result = await this.open(this.path, { reload: true });
      if (result === "missing" && !this.closed) {
        const parent = this.parents.pop();
        await this.open(parent?.directory ?? dirname4(this.path), { filter: parent?.filter, changes: parent?.changes });
      }
    }
    if (message && !this.closed) {
      this.message = safeText(message);
      this.redraw();
    }
  }
  /** Run before host shortcuts, including Ctrl-C and bracketed paste. */
  handleShellInput(raw) {
    if (!this.shellPane || this.editorRunning || this.closed) return false;
    const key = keyOf(raw);
    if (key?.kind === "release") return this.focusPrefix || this.shellFocused || key.id === "f6";
    let switchFocus = key?.id === "f6";
    if (this.focusPrefix) {
      this.focusPrefix = false;
      if (key?.id === "o" && key.kind === "press") switchFocus = true;
      else if (this.shellFocused) this.shellPane.write("");
    } else if (key?.id === "ctrl+x" && key.kind === "press") {
      this.focusPrefix = true;
      return true;
    }
    if (switchFocus) {
      if (key?.kind === "press") {
        this.shellFocused = !this.shellFocused;
        this.redraw();
      }
      return true;
    }
    if (!this.shellFocused) return false;
    this.shellPane.write(raw);
    return true;
  }
  async openShellPane(pane, cwd, selected) {
    if (this.openingShellPane) return;
    this.openingShellPane = true;
    try {
      await splitShell(pane, cwd, selected, shellWidth(this.ui.size().columns, !!this.picker));
    } catch (error) {
      if (!this.closed) {
        const err = error;
        this.message = safeText(`tmux split failed: ${err.stderr?.trim() || err.message}`);
        this.redraw();
      }
    } finally {
      this.openingShellPane = false;
    }
  }
  async startEditing() {
    this.editorRunning = true;
    this.loader.abort();
    this.stopWatching();
    this.images.clearFrames();
    try {
      let message;
      try {
        message = await this.ui.suspend(() => this.runEditor(this.path));
      } catch (error) {
        message = `Emacs failed: ${error.message}`;
      }
      if (this.closed) return;
      await this.open(this.path, { reload: true });
      if (message && !this.closed) {
        this.message = safeText(message);
        this.redraw();
      }
    } finally {
      this.editorRunning = false;
    }
  }
  requestClose() {
    if (!this.editorRunning && !this.shellPane) return true;
    this.message = this.editorRunning ? "Emacs is running \u2014 exit it with C-x C-c first" : "Shell is running \u2014 press F6 and exit it first";
    this.redraw();
    return false;
  }
  closeViewer() {
    if (this.requestClose()) {
      this.dispose();
      this.done();
    }
  }
  setPage(page) {
    if (this.document?.kind !== "pdf") return;
    page = Math.max(1, Math.min(this.document.pages, page));
    if (page === this.page) return;
    this.page = page;
    this.resetZoom();
    this.redraw();
  }
  // Numbering applies to text/code and Markdown source rows only — never to
  // rendered Markdown, extracted PDF text, panels, the picker, or any image
  // display (the imageMode guard also absorbs a stale focused image from
  // batched input arriving between a source toggle and its repaint).
  get numbersEligible() {
    return !this.panel && !this.picker && !this.imageMode() && this.diff === void 0 && (this.document?.kind === "text" || this.document?.kind === "markdown" && this.source);
  }
  toggleNumbers() {
    if (!this.numbersEligible) return;
    this.numbers = !this.numbers;
    queueLineNumbersSave(this.numbers);
    this.redraw(true);
  }
  /** The laid-out source lines; only meaningful while the source is what is shown. */
  sourceUnits() {
    const block2 = this.getLayout(this.width).blocks[0];
    return block2?.kind === "text" ? block2.units ?? [] : [];
  }
  startSelection() {
    this.toggling.abort();
    let line;
    if (this.document?.kind === "markdown" && !this.source) {
      line = this.sourceLineAtTop(this.document.source.split("\n"));
      this.source = true;
      this.visibleImages = [];
      this.horizontal = 0;
      this.redraw(true);
    } else {
      const match2 = this.matchIndex === void 0 ? void 0 : this.searchState().matches[this.matchIndex].row;
      const visible = match2 !== void 0 && match2 >= this.offset && match2 < this.offset + this.bodyHeight;
      line = lineAtRow(this.sourceUnits(), visible ? match2 : this.offset);
    }
    this.selection = { anchor: line, cursor: line };
    this.moveSelection(line);
  }
  /** Rendered Markdown keeps no line numbers: take the likeliest source line for the text on top. */
  sourceLineAtTop(source) {
    let row = 0;
    let text2 = "";
    for (const block2 of this.getLayout(this.width).blocks) {
      if (block2.kind === "text") text2 ||= block2.units?.find((unit) => row + unit.spans.at(-1).row >= this.offset)?.content.slice(0, 24) ?? "";
      row += block2.kind === "text" ? block2.lines.length : block2.rows;
    }
    const estimate = Math.floor(this.offset / Math.max(1, row) * source.length);
    let nearest = estimate;
    let best = Infinity;
    if (text2) for (const [line, content] of source.entries()) {
      const distance = Math.abs(line - estimate);
      if (distance < best && content.includes(text2)) {
        best = distance;
        nearest = line;
      }
    }
    return nearest;
  }
  moveSelection(line) {
    const units = this.sourceUnits();
    const cursor = this.selection.cursor = Math.max(0, Math.min(lastLine(units), line));
    this.reveal(units[cursor]);
    this.redraw();
  }
  /** Scroll just far enough to show a source line. */
  reveal({ spans }) {
    const first = spans[0].row, end = spans[spans.length - 1].row;
    if (first < this.offset) this.offset = first;
    else if (end >= this.offset + this.bodyHeight) this.offset = Math.min(first, end - this.bodyHeight + 1);
  }
  selectedLines() {
    if (!this.selection) return void 0;
    const { anchor, cursor } = this.selection;
    return { from: Math.min(anchor, cursor), to: Math.max(anchor, cursor) };
  }
  selectionInput(is) {
    const { cursor } = this.selection;
    if (is(VIEW.up)) this.moveSelection(cursor - 1);
    else if (is(VIEW.down)) this.moveSelection(cursor + 1);
    else if (is(VIEW.pageUp)) this.moveSelection(cursor - this.bodyHeight);
    else if (is(VIEW.pageDown)) this.moveSelection(cursor + this.bodyHeight);
    else if (is(VIEW.home)) this.moveSelection(0);
    else if (is(VIEW.end)) this.moveSelection(Infinity);
    else if (is(VIEW.reference)) {
      const lines = this.selectedLines();
      this.selection = void 0;
      this.insertReference(this.path, lines);
    } else if (is(VIEW.select) || is(VIEW.back)) {
      this.selection = void 0;
      this.redraw();
    }
  }
  /** Put `path:from-to` in the composer; `/view` accepts the same text. */
  insertReference(path5, lines) {
    const { cwd = dirname4(path5), onInsert } = this.options;
    const reference2 = lines ? referenceTo(path5, cwd, lines.from + 1, lines.to + 1) : referenceTo(path5, cwd);
    if (!onInsert) this.message = "This session has no input box to insert into";
    else if (!reference2) this.message = "This name has control characters and cannot be inserted";
    else {
      onInsert(`${reference2} `);
      this.message = `Added ${reference2} to the input box (not sent)`;
    }
    this.redraw();
  }
  handleInput(data) {
    if (this.closed || this.terminalBusy || this.handleShellInput(data) || isKeyRelease(data)) return;
    const raw = data;
    const key = keyOf(data);
    if (key?.text) data = key.text;
    const id = motionId(key?.id ?? "");
    const is = (binding) => pressed(binding, id, data);
    this.target = void 0;
    if (this.document || this.picker || this.diff !== void 0) this.message = "";
    if (is(VIEW.close)) {
      this.closeViewer();
      return;
    }
    if (id === "escape" || id === "ctrl+g") {
      if (this.inputMode || this.confirmDelete || this.remotePrompt) {
        this.inputMode = void 0;
        this.input.focused = false;
        this.confirmDelete = void 0;
        this.remotePrompt = false;
        this.redraw();
        return;
      }
      if (id === "ctrl+g") return;
    }
    if (this.confirmDelete) {
      const entry = this.confirmDelete;
      this.confirmDelete = void 0;
      if (data.toLowerCase() === "y") void this.deleteEntry(entry);
      else this.redraw();
      return;
    }
    if (this.remotePrompt) {
      this.remotePrompt = false;
      if (data.toLowerCase() === "y") {
        this.images.remoteAllowed = true;
        this.message = "";
        this.images.clearFrames();
        this.images.refresh();
        this.redraw(true);
      } else this.redraw();
      return;
    }
    if (this.inputMode === "search" && (id === "tab" || id === "ctrl+s" || id === "ctrl+r")) {
      this.isearch(id === "ctrl+r" ? -1 : 1);
      return;
    }
    if (this.inputMode) {
      this.input.handleInput(raw);
      this.redraw();
      return;
    }
    if (this.selection) {
      this.selectionInput(is);
      return;
    }
    if (is(VIEW.shell) && !this.panel && !this.loading && (this.picker || this.document)) {
      const cwd = this.picker?.directory ?? dirname4(this.path);
      const selected = this.picker ? this.filteredEntries()[this.picker.selected]?.path : this.path;
      const pane = process.env.TMUX_PANE;
      if (terminalCapabilities().multiplexer === "tmux" && process.env.TMUX && pane && /^%\d+$/.test(pane))
        void this.openShellPane(pane, cwd, selected);
      else this.startEmbeddedShell(cwd, selected);
      return;
    }
    const back = is(VIEW.back);
    if (back && !this.focusImage && !(this.panel && (this.document || this.picker || this.diff !== void 0 || this.parents.length || this.loading))) {
      if (this.diff !== void 0 && this.document && !this.parents.at(-1)?.changes) void this.toggleDiff();
      else if (this.picker?.changes) void this.open(this.picker.directory, { select: this.filteredEntries()[this.picker.selected]?.path });
      else if (this.parents.length) this.openParent(true);
      else this.closeViewer();
      return;
    }
    if (is(VIEW.help)) {
      this.panel = HELP;
      this.offset = 0;
      this.images.clearFrames();
      this.redraw(true);
      return;
    }
    if (is(VIEW.diagnostics)) {
      void this.showDiagnostics();
      return;
    }
    if (is(VIEW.leave) || back) {
      if (this.panel) this.panel = void 0;
      else {
        this.focusImage = void 0;
        this.resetZoom();
      }
      this.offset = 0;
      if (!this.document && !this.picker && this.diff === void 0) void this.open(this.path);
      this.redraw(true);
      return;
    }
    if (is(VIEW.reload)) {
      void this.open(this.path, { reload: true });
      return;
    }
    if (is(VIEW.browse)) {
      if (this.picker) void this.open(this.picker.directory);
      else this.openParent();
      return;
    }
    if (!this.panel && !this.picker && !this.loading && (this.document || this.diff !== void 0)) {
      if (is(VIEW.reference)) {
        this.insertReference(this.path);
        return;
      }
      if (is(VIEW.changes)) {
        void this.toggleDiff();
        return;
      }
    }
    if (!this.panel && this.diff === void 0 && this.document?.kind === "binary") {
      this.scroll(is, false);
      return;
    }
    if (is(VIEW.remote) && this.document?.kind === "markdown") {
      this.remotePrompt = true;
      this.redraw();
      return;
    }
    if (is(VIEW.search)) {
      this.startInput(this.picker && !this.panel ? "filter" : "search");
      return;
    }
    if (this.picker && !this.panel) {
      const { picker } = this;
      const entries = this.filteredEntries();
      const entry = entries[picker.selected];
      const last = Math.max(0, entries.length - 1);
      if (is(LIST.open) && entry) {
        this.parents.push({ directory: picker.directory, filter: this.filter, changes: picker.changes });
        if (isGalleryEntry(entry) && !picker.changes) {
          const images = entries.filter(isGalleryEntry);
          this.gallery = { entries: images, index: images.indexOf(entry) };
        }
        void this.open(entry.path, { diff: picker.changes });
      } else if (is(LIST.parent)) this.openParent();
      else if (is(LIST.refresh)) void this.open(this.path, { reload: true });
      else if (is(LIST.changes)) void this.open(picker.directory, { changes: !picker.changes, select: entry?.path, filter: this.filter });
      else if (is(LIST.reference) && entry) this.insertReference(entry.path);
      else if (is(LIST.previous)) picker.selected = Math.max(0, picker.selected - 1);
      else if (is(LIST.next)) picker.selected = Math.min(last, picker.selected + 1);
      else if (is(VIEW.pageUp)) picker.selected = Math.max(0, picker.selected - this.directoryPageSize);
      else if (is(VIEW.pageDown)) picker.selected = Math.min(last, picker.selected + this.directoryPageSize);
      else if (is(VIEW.home)) picker.selected = 0;
      else if (is(VIEW.end)) picker.selected = last;
      else if (picker.changes) return;
      else if (is(LIST.newFile)) this.startInput("new file");
      else if (is(LIST.newDirectory)) this.startInput("new directory");
      else if (is(LIST.rename) && entry) this.startInput("rename", entry.name);
      else if (is(LIST.remove) && entry) this.confirmDelete = entry;
      this.redraw();
      return;
    }
    if (is(VIEW.edit) && this.editable()) {
      void this.startEditing();
      return;
    }
    if (is(VIEW.mindmap) && this.mindmappable()) {
      this.options.onMindmap(this.path);
      return;
    }
    if (is(VIEW.select) && this.editable() && this.diff === void 0) {
      this.startSelection();
      return;
    }
    if (is(VIEW.source) && !this.panel && this.diff === void 0 && (this.document?.kind === "markdown" || this.document?.kind === "pdf")) {
      this.source = !this.source;
      this.focusImage = void 0;
      this.visibleImages = [];
      this.offset = 0;
      this.images.clearFrames();
      if (this.source && this.document.kind === "pdf" && this.pdfSource === void 0) void this.loadPdfText();
      this.redraw(true);
      return;
    }
    const gallery = this.gallery;
    if (gallery && !this.panel && this.diff === void 0) {
      const previous = is(IMAGE.previous);
      if (previous || is(IMAGE.next)) {
        const count = gallery.entries.length;
        if (count > 1) {
          gallery.index = (gallery.index + (previous ? count - 1 : 1)) % count;
          void this.open(gallery.entries[gallery.index].path);
        }
        return;
      }
    }
    if (this.document?.kind === "pdf" && !this.panel && this.diff === void 0) {
      if (is(IMAGE.page)) {
        this.startInput("page");
        return;
      }
      if ((this.imageMode() || !is(VIEW.pageUp) && !is(VIEW.pageDown)) && (is(IMAGE.previous) || is(IMAGE.next))) {
        this.setPage(this.page + (is(IMAGE.previous) ? -1 : 1));
        return;
      }
    }
    if (this.imageMode()) {
      if (is(IMAGE.zoomIn)) this.zoom = Math.min(32, this.zoom * 1.2);
      else if (is(IMAGE.zoomOut)) this.zoom = Math.max(0.05, this.zoom / 1.2);
      else if (is(IMAGE.fit)) this.resetZoom();
      else if (is(IMAGE.actual)) {
        this.zoom = 1;
        this.actualSize = true;
      } else if (is(VIEW.left)) this.panX = Math.max(0, this.panX - 0.1);
      else if (is(VIEW.right)) this.panX = Math.min(1, this.panX + 0.1);
      else if (is(VIEW.up)) this.panY = Math.max(0, this.panY - 0.1);
      else if (is(VIEW.down)) this.panY = Math.min(1, this.panY + 0.1);
      this.redraw();
      return;
    }
    if (is(VIEW.image) && this.visibleImages.length) {
      this.focusImage = this.visibleImages[0];
      this.resetZoom();
      this.redraw();
      return;
    }
    if (is(VIEW.wrap)) {
      this.wrap = !this.wrap;
      this.horizontal = 0;
      this.redraw(true);
      return;
    }
    if (is(VIEW.numbers)) {
      this.toggleNumbers();
      return;
    }
    if (is(VIEW.next) || is(VIEW.previous)) {
      this.findMatch(is(VIEW.previous) ? -1 : 1);
      return;
    }
    this.scroll(is, true);
  }
  scroll(is, horizontal) {
    if (is(VIEW.up)) this.offset--;
    else if (is(VIEW.down)) this.offset++;
    else if (is(VIEW.pageUp)) this.offset -= this.bodyHeight;
    else if (is(VIEW.pageDown)) this.offset += this.bodyHeight;
    else if (is(VIEW.home)) this.offset = 0;
    else if (is(VIEW.end)) this.offset = Math.max(0, this.totalRows - this.bodyHeight);
    else if (horizontal && is(VIEW.left)) this.horizontal = Math.max(0, this.horizontal - 8);
    else if (horizontal && is(VIEW.right)) this.horizontal = Math.min(1e5, this.horizontal + 8);
    else return;
    this.offset = Math.max(0, Math.min(Math.max(0, this.totalRows - this.bodyHeight), this.offset));
    this.redraw();
  }
  /** Search the current input without closing or modifying the prompt. */
  isearch(direction) {
    this.findMatch(direction, safeText(this.input.getValue()).replace(/\n/g, ""));
  }
  startInput(mode, initial) {
    this.inputMode = mode;
    this.input.setValue(initial ?? (mode === "filter" ? this.filter : mode === "search" ? this.query : ""));
    this.input.handleInput("\x1B[F");
    this.input.focused = this.focused;
    this.redraw();
  }
  submitInput(value) {
    const mode = this.inputMode;
    this.inputMode = void 0;
    this.input.focused = false;
    value = safeText(value).replace(/\n/g, "");
    if (mode === "filter") {
      this.filter = value;
      if (this.picker) this.picker.selected = 0;
    }
    if (mode === "search" && (value !== this.query || this.matchIndex === void 0)) this.findMatch(1, value);
    if (mode === "page" && this.document?.kind === "pdf") {
      const page = Number(value);
      if (Number.isInteger(page) && page >= 1 && page <= this.document.pages) this.setPage(page);
      else this.message = `Choose a page from 1 to ${this.document.pages}`;
    }
    if (mode === "rename" || mode === "new file" || mode === "new directory") {
      void this.changeEntry(mode, value);
      return;
    }
    this.redraw();
  }
  /** Rename the selected entry or create one in the listed directory, then relist with the result selected. */
  async changeEntry(mode, name) {
    const picker = this.picker;
    if (!picker) return;
    const entry = this.filteredEntries()[picker.selected];
    if (!name || name === "." || name === ".." || /[/\0]/.test(name) || process.platform === "win32" && name.includes("\\")) {
      this.message = `Invalid name "${name}": use one file or directory name`;
      this.redraw();
      return;
    }
    const target = join4(picker.directory, name);
    try {
      if (mode === "new file") await writeFile(target, "", { flag: "wx" });
      else if (mode === "new directory") await mkdir(target);
      else if (entry && target !== entry.path) {
        const existing = await lstat2(target).catch(() => void 0);
        if (existing && existing.ino !== (await lstat2(entry.path)).ino) throw Object.assign(new Error(), { code: "EEXIST" });
        await rename(entry.path, target);
      }
    } catch (error) {
      this.message = error.code === "EEXIST" ? `${name} already exists` : safeText(error.message);
      this.redraw();
      return;
    }
    if (this.picker !== picker) return;
    await this.open(picker.directory, { reload: true, select: target });
    this.message = mode === "rename" ? `Renamed to ${name}` : `Created ${name}${mode === "new directory" ? "/" : ""}`;
    this.redraw();
  }
  /** Delete a listed entry (a directory with its contents; a symlink, never its target) and keep the neighbour selected. */
  async deleteEntry(entry) {
    const picker = this.picker;
    if (!picker) return;
    const entries = this.filteredEntries();
    const index = entries.findIndex((item) => item.path === entry.path);
    const neighbour = entries[index + 1] ?? entries[index - 1];
    try {
      await rm(entry.path, { recursive: entry.directory });
    } catch (error) {
      this.message = safeText(error.message);
      this.redraw();
      return;
    }
    if (this.picker !== picker) return;
    await this.open(picker.directory, { reload: true, select: neighbour?.path });
    this.message = `Deleted ${entry.name}${entry.directory ? "/" : ""}`;
    this.redraw();
  }
  async loadPdfText() {
    const controller = this.loader;
    if (this.pdfTextLoading === controller) return;
    this.pdfTextLoading = controller;
    this.message = "Extracting PDF text\u2026";
    this.redraw();
    try {
      const source = await pdfText(this.path, controller.signal);
      if (controller.signal.aborted) return;
      this.swap(() => {
        this.pdfSource = source || "No text layer found. Scanned PDFs require OCR (not included).";
      });
      this.message = "";
      this.redraw();
    } catch (error) {
      if (controller.signal.aborted) return;
      this.message = safeText(error.message);
      this.swap(() => {
        this.pdfSource = `Text unavailable: ${this.message}`;
      });
      this.redraw();
    } finally {
      if (this.pdfTextLoading === controller) this.pdfTextLoading = void 0;
    }
  }
  filteredEntries() {
    const entries = this.picker?.entries ?? [];
    const filter = this.filter.toLowerCase();
    return filter ? entries.filter((entry) => entry.name.toLowerCase().includes(filter)) : entries;
  }
  // After scrolling, schedule the current viewport, not previously visible rows.
  loadVisibleDetails(entries) {
    if (this.readingDetails) return;
    const batch = [];
    for (const entry of entries) {
      if (this.fileDetails.has(entry)) continue;
      batch.push(readFileDetails(entry).then((details) => {
        this.fileDetails.set(entry, details);
      }));
      if (batch.length === 8) break;
    }
    if (!batch.length) return;
    this.readingDetails = true;
    void Promise.all(batch).finally(() => {
      this.readingDetails = false;
      this.redraw();
    });
  }
  wrapLine(line, width) {
    const expanded = line.replace(/\t/g, "    ");
    return this.wrap ? wrapTextWithAnsi(expanded, width) : [expanded];
  }
  lineNumber(index, digits) {
    return this.theme.fg("dim", `${String(index + 1).padStart(digits)} \u2502 `);
  }
  /** `code` asks for syntax colours; large text gets them in slices after the first paint. */
  textLines(text2, width, code2) {
    const large = code2 && text2.length > SYNC_HIGHLIGHT_LIMIT;
    if (large && this.highlighting?.text !== text2) {
      this.stopHighlighting();
      this.highlighting = { text: text2, run: new ProgressiveHighlight(text2, code2.language, this.theme, (start, end) => this.paintHighlight(start, end)) };
    }
    const highlighting = large ? this.highlighting : void 0;
    const lines = code2 && !large ? highlightCode(text2, code2.language, this.theme) : text2.split("\n");
    const digits = String(lines.length).length;
    const numbered = this.numbersEligible && this.numbers;
    const indent = numbered ? digits + 3 : 0;
    const contentWidth = Math.max(1, width - indent);
    const rows = [];
    const units = [];
    for (const [index, source] of lines.entries()) {
      const line = highlighting?.run.line(index) ?? source;
      const prefix = numbered ? this.lineNumber(index, digits) : "";
      if (source.length <= contentWidth && /^[ -~]*$/.test(source)) {
        units.push({ content: source, spans: [{ row: rows.length, start: 0, end: source.length, offset: indent }] });
        rows.push(prefix + line);
        continue;
      }
      const plain = stripVTControlCharacters2(line.replace(/\t/g, "    "));
      const wrapped = this.wrapLine(line, contentWidth);
      const unit = { content: plain, spans: [] };
      let position = 0;
      for (const [partIndex, part] of wrapped.entries()) {
        const visible = stripVTControlCharacters2(part);
        const start = plain.startsWith(visible, position) ? position : plain.startsWith(visible, position + 1) ? position + 1 : Math.max(0, plain.indexOf(visible, position));
        unit.spans.push({ row: rows.length, start, end: start + visible.length, offset: indent });
        rows.push((partIndex === 0 ? prefix : " ".repeat(indent)) + part);
        position = start + visible.length;
      }
      units.push(unit);
    }
    return { lines: rows, units, highlighting };
  }
  /** Colour finished lines in place: wrapping, search ranges and scrolling do not move. */
  paintHighlight(start, end) {
    const block2 = this.layout?.blocks[0];
    if (block2?.kind !== "text" || !block2.units || !block2.highlighting || block2.highlighting !== this.highlighting) return;
    const { units, lines, highlighting: { run: run2 } } = block2;
    const digits = String(units.length).length;
    for (let index = start; index < end; index++) {
      const { spans } = units[index];
      const indent = spans[0].offset;
      const parts = this.wrapLine(run2.line(index), Math.max(1, this.width - indent));
      if (parts.length !== spans.length) continue;
      for (const [part, { row }] of spans.entries()) {
        lines[row] = (!indent ? "" : part ? " ".repeat(indent) : this.lineNumber(index, digits)) + parts[part];
      }
    }
    if (units[start].spans[0].row < this.offset + this.bodyHeight && units[end - 1].spans.at(-1).row >= this.offset) this.redraw();
  }
  inlineSize(target, width) {
    return this.images.inlineSize(target, width, this.inlineRows, capabilities());
  }
  get inlineRows() {
    return Math.max(1, Math.min(12, this.bodyHeight - 1));
  }
  getLayout(width) {
    const cap = capabilities();
    const key = `${this.diff !== void 0}|${width}|${this.bodyHeight}|${this.source}|${this.wrap}|${this.numbers}|${this.panel ?? ""}|${this.pdfSource ?? ""}|${cap.protocol}|${cap.cellWidth}|${cap.cellHeight}|${markdownLook().mermaid}`;
    if (this.layout?.key === key) return this.layout;
    let blocks = [];
    if (this.panel) blocks = [{ kind: "text", ...this.textLines(this.panel, width) }];
    else if (this.diff !== void 0) blocks = [{ kind: "text", ...this.textLines(safeText(this.diff), width, { language: "diff" }) }];
    else if (this.document?.kind === "markdown" && !this.source) {
      const renderWidth = this.wrap ? width : Math.min(4096, this.document.source.split("\n").reduce((max, line) => Math.max(max, visibleWidth(line)), width));
      blocks = this.document.blocks.flatMap((block2) => {
        if (block2.kind === "image") return [{ kind: "image", target: block2.target, alt: block2.alt, rows: this.inlineSize(block2.target, width).rows }];
        if (block2.kind === "text") return [this.markdownBlock(markdownLines(block2.text, renderWidth, this.theme), block2)];
        if (!block2.pie || !markdownLook().mermaid) return [{ kind: "text", ...this.textLines(block2.source, width) }];
        const legend = { kind: "text", ...this.textLines(pieLegend(block2.pie), width) };
        if (!cap.protocol || width < 5) return [legend];
        const target = pieImageTarget(block2.pie);
        return [{ kind: "image", target, alt: "Pie chart", rows: this.inlineSize(target, width).rows }, legend];
      });
    } else if (this.document?.kind === "text" || this.document?.kind === "markdown") {
      blocks = [{ kind: "text", ...this.textLines(this.document.source, width, { language: languageFromPath(this.document.path) }) }];
    } else if (this.document?.kind === "pdf" && this.source) {
      blocks = [{ kind: "text", ...this.textLines(this.pdfSource ?? "Extracting text\u2026", width) }];
    }
    this.layout = { key, blocks };
    return this.layout;
  }
  // Match source-derived text forward, preserving hard boundaries and the spaces
  // dropped by wrapping.
  // Unaligned decorations stay row-local; native span metadata would
  // allow cross-row search there without guessing or rescanning the source.
  markdownBlock(rows, block2) {
    const sourceUnits = markdownSourceUnits(block2);
    const units = [];
    let unit = 0, position = 0;
    let open2;
    let openUnit = 0, start = 0, end = 0;
    const flush = () => {
      if (!open2) return;
      open2.content = sourceUnits[openUnit].slice(start, end);
      units.push(open2);
      open2 = void 0;
    };
    for (const [row, raw] of rows.entries()) {
      const rendered = stripVTControlCharacters2(raw);
      const plain = rendered.trim();
      if (!plain) {
        flush();
        continue;
      }
      while (unit < sourceUnits.length && position >= sourceUnits[unit].length) {
        unit++;
        position = 0;
      }
      const sourceText = sourceUnits[unit];
      const piece = plain.replace(/^(?:[│▏>]\s*)+/, "").replace(/^(?:[•*+-]|\d+[.)])\s+/, "");
      const at2 = position + (sourceText?.[position] === " " ? 1 : 0);
      if (piece && sourceText?.startsWith(piece, at2)) {
        if (open2 && openUnit !== unit) flush();
        if (!open2) {
          open2 = { content: "", spans: [] };
          openUnit = unit;
          start = at2;
        }
        end = at2 + piece.length;
        open2.spans.push({ row, start: at2 - start, end: end - start, offset: rendered.indexOf(piece) });
        position = end;
      } else {
        flush();
        units.push({ content: plain, spans: [{ row, start: 0, end: plain.length, offset: rendered.indexOf(plain) }] });
      }
    }
    flush();
    return { kind: "text", lines: rows, units };
  }
  searchState(layout = this.getLayout(this.width)) {
    if (!layout.search || layout.search.query !== this.query) {
      const matches = [];
      const highlights = [];
      if (this.query.trim()) {
        const pattern = new RegExp(this.query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu");
        let cursor = 0;
        for (const block2 of layout.blocks) {
          const units = block2.kind === "image" ? [{ content: `[${block2.target}]`, spans: [{ row: 0, start: 0, end: block2.target.length + 2, offset: 0 }] }] : block2.units ?? [];
          for (const unit of units) {
            let first = 0;
            for (const hit of unit.content.matchAll(pattern)) {
              const end = hit.index + hit[0].length;
              while (first < unit.spans.length && unit.spans[first].end <= hit.index) first++;
              if (first === unit.spans.length || unit.spans[first].start >= end) continue;
              const matchIndex = matches.length;
              for (let index = first; index < unit.spans.length && unit.spans[index].start < end; index++) {
                const span = unit.spans[index];
                const row = cursor + span.row;
                const start = span.offset + Math.max(hit.index, span.start) - span.start;
                const stop2 = span.offset + Math.min(end, span.end) - span.start;
                let range;
                if (index === first) {
                  const match2 = { start, end: stop2, matchIndex, row, content: unit.content, at: hit.index, line: block2.kind === "text" ? block2.lines[span.row] : void 0 };
                  matches.push(match2);
                  range = match2;
                } else {
                  range = { start, end: stop2, matchIndex };
                }
                (highlights[row] ??= []).push(range);
              }
            }
          }
          cursor += block2.kind === "text" ? block2.lines.length : block2.rows;
        }
      }
      layout.search = { query: this.query, matches, highlights };
    }
    return layout.search;
  }
  highlightMatches(line, ranges) {
    if (!ranges?.length) {
      return line;
    }
    const plain = stripVTControlCharacters2(line);
    let result = "";
    let column = 0;
    let position = 0;
    let measuredColumn = 0;
    const viewportStart = this.wrap ? 0 : this.horizontal;
    for (const range of ranges) {
      const start = measuredColumn + visibleWidth(plain.slice(position, range.start));
      const end = start + visibleWidth(plain.slice(range.start, range.end));
      position = range.end;
      measuredColumn = end;
      if (start >= viewportStart + this.width) {
        break;
      }
      if (end <= viewportStart) {
        continue;
      }
      const highlight = range.matchIndex === this.matchIndex ? "\x1B[0;1;4;30;106m" : "\x1B[0;30;103m";
      result += sliceByColumn(line, column, start - column) + "\x1B[0m";
      const match2 = sliceByColumn(line, start, end - start);
      result += highlight + match2.replace(/\x1b\[[0-9;:]*m/g, (code2) => code2 + highlight) + "\x1B[0m";
      column = end;
    }
    return result + sliceByColumn(line, column, Math.max(0, visibleWidth(line) - column));
  }
  findMatch(direction, input) {
    const changed = input !== void 0 && input !== this.query;
    const previous = changed && this.matchIndex !== void 0 ? this.searchState().matches[this.matchIndex] : void 0;
    if (changed) {
      this.query = input;
      this.matchIndex = void 0;
    }
    if (!this.query.trim()) {
      if (changed) {
        this.message = "";
        this.redraw();
      }
      return;
    }
    const { matches } = this.searchState();
    if (!matches.length) {
      this.matchIndex = void 0;
      this.message = `No match: ${this.query}`;
      this.redraw();
      return;
    }
    let index;
    if (this.matchIndex !== void 0 && matches[this.matchIndex]) {
      index = (this.matchIndex + direction + matches.length) % matches.length;
    } else {
      const row = previous?.row ?? this.offset;
      index = direction > 0 ? matches.findIndex((match3) => match3.row > row || input !== void 0 && match3.row === row && match3.start >= (previous?.start ?? 0)) : matches.findLastIndex((match3) => match3.row < row || previous !== void 0 && match3.row === row && match3.start < previous.start);
      if (index === -1) index = direction > 0 ? 0 : matches.length - 1;
    }
    const match2 = matches[index];
    if (!this.wrap && match2.line !== void 0) {
      const plain = stripVTControlCharacters2(match2.line);
      const start = visibleWidth(plain.slice(0, match2.start));
      const end = start + visibleWidth(plain.slice(match2.start, match2.end));
      if (start < this.horizontal || end > this.horizontal + this.width) this.horizontal = start;
    }
    this.matchIndex = index;
    this.offset = match2.row;
    this.message = "";
    this.redraw();
  }
  /** The images a page turn would show next, as the targets that turn requests. */
  neighbours() {
    if (this.gallery) {
      const { entries, index } = this.gallery;
      const count = entries.length;
      const near = /* @__PURE__ */ new Set([entries[(index + 1) % count], entries[(index + count - 1) % count]]);
      near.delete(entries[index]);
      return [...near].map((entry) => pathToFileURL2(entry.path).href);
    }
    if (this.document?.kind !== "pdf") return [];
    const { pages } = this.document;
    return [this.page + 1, this.page - 1].filter((page) => page >= 1 && page <= pages).map((page) => `pdf:${page}`);
  }
  frame(title, body, status, width, header) {
    const border = this.theme.fg("borderMuted", "\u2500".repeat(width));
    return [
      this.theme.fg("accent", truncateToWidth(safeText(title).replace(/[\n\t]/g, " "), width)),
      header ?? border,
      ...body.slice(0, this.bodyHeight),
      border,
      truncateToWidth(status.replace(/[\n\t]/g, " "), width)
    ];
  }
  render(width) {
    const pane = this.shellPane;
    if (!pane) return this.renderPreview(width);
    const rows = this.ui.size().rows;
    if (width < 4 || rows < 6) return [truncateToWidth("Enlarge terminal for split view", width)];
    const right = shellWidth(width, !!this.picker);
    const left = width - right - 1;
    pane.resize(right, rows - 2);
    const lines = this.renderPreview(left);
    const shell = pane.render(this.shellFocused && this.focused);
    const heading2 = this.theme.fg(this.shellFocused ? "accent" : "muted", "Shell \xB7 F6 / C-x o: switch focus");
    const divider = this.theme.fg("borderMuted", "\u2502");
    for (let i = 0; i < lines.length; i++) {
      lines[i] = truncateToWidth(lines[i], left, "", true) + divider + truncateToWidth(i === 0 ? heading2 : shell[i - 1] ?? "", right, "");
    }
    return lines;
  }
  renderPreview(width) {
    width = Math.max(1, width);
    const quit = this.parents.length || this.focusImage || this.diff !== void 0 || this.picker?.changes || this.panel && (this.document || this.picker) ? "back" : "close";
    if (this.ui.size().rows < 6) return [truncateToWidth(`omp-view \xB7 enlarge terminal \xB7 Esc: ${quit}`, width)];
    this.images.beginRender();
    this.width = Math.max(1, width);
    this.bodyHeight = Math.max(1, this.ui.size().rows - 5);
    let page;
    let body = [];
    let listHeader;
    this.visibleImages = [];
    const document = this.document;
    let title = this.picker ? this.picker.directory : this.path;
    if (this.gallery) title = `Image ${this.gallery.index + 1}/${this.gallery.entries.length} \xB7 ${basename3(this.path)}`;
    if (this.panel) title = "omp-view";
    else if (this.diff !== void 0 || this.picker?.changes) title = `changes against HEAD \xB7 ${title}`;
    else if (document && "truncated" in document && document.truncated) {
      title = `first ${formatBytes(document.truncated.bytesRead)} of ${formatBytes(document.truncated.totalBytes)} \xB7 ${title}`;
    }
    if (this.loading) body = ["Loading\u2026"];
    else if (this.picker && !this.panel) {
      const entries = this.filteredEntries();
      const symbols = this.theme.symbols;
      const defaultIcon = symbols.langIcon(void 0);
      const iconWidth = symbols.preset === "ascii" ? 6 : 2;
      const nameFor = (entry, selected) => {
        const glyph = entry.directory ? symbols.icon("folder") : symbols.langIcon(languageFromPath(entry.name));
        const icon = !entry.directory && (!glyph || glyph === defaultIcon) ? symbols.icon("file") : glyph;
        const padding = " ".repeat(Math.max(0, iconWidth - visibleWidth(icon)));
        const { change } = entry;
        const status2 = change ? `${CHANGE_LETTERS[change.kind]} ` : "";
        const notes = change ? [change.previous && `from ${change.previous}`, change.staged && (change.unstaged ? "partly staged" : "staged")].filter(Boolean) : [];
        return `${selected ? ">" : " "} ${icon}${padding} ${status2}${safeText([entry.name, ...notes].join(" \xB7 ")).replace(/[\n\t]/g, " ")}${entry.directory ? "/" : ""}`;
      };
      const compact = width < FULL_LIST_WIDTH && (!!this.shellPane || terminalCapabilities().multiplexer === "tmux");
      if (compact && entries.length) {
        const selected = this.picker.selected;
        const entryLines = (entry, index) => {
          const name = truncateToWidth(nameFor(entry, index === selected), width);
          const details = this.fileDetails.get(entry);
          const fields = [
            `Type: ${details?.type || "\u2014"}`,
            `Mode: ${details?.permissions || "\u2014"}`,
            `Size: ${details?.size || "\u2014"}`,
            `Created: ${details?.created || "\u2014"}`
          ];
          return [
            index === selected ? this.theme.fg("accent", name) : name,
            ...fields.flatMap((field2) => wrapTextWithAnsi(field2, width).map((line) => truncateToWidth(line, width, "")))
          ];
        };
        const selectedLines = entryLines(entries[selected], selected);
        this.directoryPageSize = 1;
        if (width < 20 || selectedLines.length > this.bodyHeight) {
          listHeader = this.theme.fg("muted", truncateToWidth(width < 20 ? "Enlarge pane for details" : "Enlarge height for details", width));
          body = [selectedLines[0]];
        } else {
          listHeader = this.theme.fg("muted", truncateToWidth("Name and file details", width));
          let start = selected;
          let end = selected + 1;
          body = selectedLines;
          while (start > 0) {
            const lines = entryLines(entries[start - 1], start - 1);
            if (body.length + lines.length > this.bodyHeight) break;
            body.unshift(...lines);
            start--;
          }
          while (end < entries.length) {
            const lines = entryLines(entries[end], end);
            if (body.length + lines.length > this.bodyHeight) break;
            body.push(...lines);
            end++;
          }
          const visible = entries.slice(start, end);
          this.directoryPageSize = visible.length;
          this.loadVisibleDetails(visible);
        }
      } else {
        const start = Math.max(0, this.picker.selected - this.bodyHeight + 1);
        const columns = fileColumns(width);
        listHeader = this.theme.fg("muted", columns.header);
        const visible = entries.slice(start, start + this.bodyHeight);
        this.directoryPageSize = this.bodyHeight;
        if (columns.hasDetails) this.loadVisibleDetails(visible);
        body = visible.map((entry, i) => {
          const selected = start + i === this.picker.selected;
          const line = columns.row(nameFor(entry, selected), this.fileDetails.get(entry));
          return selected ? this.theme.fg("accent", line) : line;
        });
      }
      if (!entries.length) body = [truncateToWidth(this.filter ? "No matching files; / changes filter" : this.picker.changes ? "No uncommitted changes here; c lists every file" : "Empty directory; a/A creates, Backspace goes to parent", width)];
      title += this.filter ? ` \xB7 filter: ${this.filter}` : "";
    } else if (this.imageMode()) {
      const target = this.focusImage ?? (document?.kind === "pdf" ? `pdf:${this.page}` : this.path);
      page = { width, fullRows: this.bodyHeight, top: 0, rows: this.bodyHeight, maxRows: this.bodyHeight };
      body = this.images.lines(target, page, { zoom: this.zoom, actualSize: this.actualSize, panX: this.panX, panY: this.panY });
      title += ` \xB7 ${this.actualSize ? "actual" : "fit"} \xD7${this.zoom.toFixed(2)}`;
      if (document?.kind === "pdf") title += ` \xB7 page ${this.page}/${document.pages}`;
    } else if (document?.kind === "binary" && !this.panel && this.diff === void 0) {
      const rowBytes = Math.max(1, Math.min(16, Math.floor((width - 13) / 4)));
      if (this.binaryRowBytes && this.binaryRowBytes !== rowBytes) {
        this.offset = Math.floor(this.offset * this.binaryRowBytes / rowBytes);
      }
      this.binaryRowBytes = rowBytes;
      this.totalRows = Math.ceil(document.bytes.length / rowBytes);
      this.offset = Math.max(0, Math.min(Math.max(0, this.totalRows - this.bodyHeight), this.offset));
      const last = Math.min(this.totalRows, this.offset + this.bodyHeight);
      for (let row = this.offset; row < last; row++) {
        const start = row * rowBytes;
        const end = Math.min(start + rowBytes, document.bytes.length);
        const hex = [];
        let ascii = "";
        for (let i = start; i < end; i++) {
          const byte = document.bytes[i];
          hex.push(byte.toString(16).padStart(2, "0"));
          ascii += byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : ".";
        }
        const address = start.toString(16).padStart(8, "0");
        body.push(truncateToWidth(`${address}  ${hex.join(" ").padEnd(rowBytes * 3 - 1)}  |${ascii}|`, width, ""));
      }
      if (this.totalRows) title += ` \xB7 ${this.offset + 1}/${this.totalRows} \xB7 binary`;
    } else {
      const layout = this.getLayout(width);
      const { blocks } = layout;
      this.totalRows = blocks.reduce((sum, block2) => sum + (block2.kind === "text" ? block2.lines.length : block2.rows), 0);
      const lines = this.panel || this.diff !== void 0 ? void 0 : this.selectedLines() ?? (this.target === void 0 ? void 0 : { from: this.target, to: this.target });
      let marked;
      const units = lines ? this.sourceUnits() : [];
      if (lines && units.length) {
        const last = lastLine(units);
        marked = { from: units[Math.min(last, lines.from)].spans[0].row, to: units[Math.min(last, lines.to)].spans.at(-1).row };
        if (this.anchored !== layout) {
          this.anchored = layout;
          if (this.selection) this.reveal(units[this.selection.cursor]);
          else {
            this.offset = marked.from;
            if (lines.from > last) this.message = `Only ${last + 1} line${last ? "s" : ""}; showing the last one`;
          }
        }
      }
      this.offset = Math.max(0, Math.min(Math.max(0, this.totalRows - this.bodyHeight), this.offset));
      const search = this.query ? this.searchState(layout) : void 0;
      let cursor = 0;
      for (const block2 of blocks) {
        const count = block2.kind === "text" ? block2.lines.length : block2.rows;
        const start = Math.max(0, this.offset - cursor);
        const end = Math.min(count, this.offset + this.bodyHeight - cursor);
        if (end > start) {
          if (block2.kind === "image") {
            this.visibleImages.push(block2.target);
            body.push(...this.images.lines(block2.target, { width, fullRows: count, top: start, rows: end - start, maxRows: this.inlineRows }));
          } else {
            body.push(...block2.lines.slice(start, end).map((line, i) => {
              const row = cursor + start + i;
              if (marked && row >= marked.from && row <= marked.to) {
                return this.theme.inverse(truncateToWidth(sliceByColumn(stripVTControlCharacters2(line), this.wrap ? 0 : this.horizontal, width), width, "", true));
              }
              const highlighted = this.highlightMatches(line, search?.highlights[row]);
              return this.wrap ? truncateToWidth(highlighted, width, "") : sliceByColumn(highlighted, this.horizontal, width);
            }));
          }
        }
        cursor += count;
        if (cursor >= this.offset + this.bodyHeight) break;
      }
      if (this.totalRows) title += ` \xB7 ${this.offset + 1}/${this.totalRows}${this.source && !this.panel && this.diff === void 0 ? " \xB7 source" : ""}`;
      const active2 = this.matchIndex === void 0 ? void 0 : search?.matches[this.matchIndex];
      if (active2 && search) title = `[${active2.matchIndex + 1}/${search.matches.length}] ${title} \xB7 match ${active2.row + 1}`;
    }
    this.images.endRender();
    this.images.prefetch(page && !this.focusImage ? this.neighbours() : [], page);
    body.push(...Array(Math.max(0, this.bodyHeight - body.length)).fill(""));
    let status = this.remotePrompt ? "Fetch remote Markdown images? Requests may reveal your IP. y: allow \xB7 any other key: deny" : this.confirmDelete ? `Delete ${safeText(this.confirmDelete.name)}${this.confirmDelete.directory ? "/ and everything in it" : ""} permanently? y: delete \xB7 any other key: cancel` : this.message || this.hints(quit);
    if (this.inputMode) {
      this.input.focused = this.focused && !this.shellFocused;
      status = `${this.inputMode}: ${this.input.render(Math.max(1, width - this.inputMode.length - 2))[0] ?? ""}`;
    }
    return this.frame(title, body, status, width, listHeader);
  }
  /** The footer: what the keys do in the current view, most useful first. */
  hints(quit) {
    const kind = this.document?.kind;
    const turn = [hint("prev", IMAGE.previous), hint("next", IMAGE.next)];
    let hints;
    if (this.selection) {
      const { from, to } = this.selectedLines();
      return [`lines ${from + 1}\u2013${to + 1}`, hint("extend", VIEW.up, VIEW.down), hint("insert reference", VIEW.reference), hint("cancel", VIEW.select)].join(" \xB7 ");
    }
    if (this.imageMode() || this.gallery && !this.panel && this.diff === void 0) {
      hints = [
        ...this.gallery || kind === "pdf" ? turn : [],
        hint("zoom", IMAGE.zoomIn, IMAGE.zoomOut),
        "arrows: pan",
        kind === "pdf" && hint("page", IMAGE.page),
        hint("fit", IMAGE.fit),
        hint("actual", IMAGE.actual)
      ];
    } else if (this.picker && !this.panel) {
      hints = this.picker.changes ? [hint("diff", LIST.open), hint("all files", LIST.changes), hint("reference", LIST.reference), hint("filter", LIST.filter)] : [
        hint("help", VIEW.help),
        hint("open", LIST.open),
        hint("parent", LIST.parent),
        hint("shell", VIEW.shell),
        hint("changes", LIST.changes),
        hint("new file/dir", LIST.newFile, LIST.newDirectory),
        hint("rename", LIST.rename),
        hint("delete", LIST.remove),
        hint("filter", LIST.filter)
      ];
    } else if (kind === "binary" && !this.panel && this.diff === void 0) {
      hints = [hint("help", VIEW.help), hint("scroll", VIEW.up, VIEW.down, VIEW.pageUp, VIEW.pageDown), hint("start/end", VIEW.home, VIEW.end)];
    } else {
      hints = [
        !this.panel && hint("help", VIEW.help),
        this.editable() && hint("edit", VIEW.edit),
        this.diff !== void 0 && !!this.document && !this.panel && hint("file", VIEW.changes),
        this.mindmappable() && this.diff === void 0 && hint("mindmap", VIEW.mindmap),
        hint("search", VIEW.search),
        hint("next", VIEW.next),
        hint("prev", VIEW.previous),
        this.editable() && this.diff === void 0 && hint("select", VIEW.select),
        this.editable() && this.diff === void 0 && hint("changes", VIEW.changes),
        !this.panel && (kind === "markdown" || kind === "pdf") && this.diff === void 0 && hint("source/text", VIEW.source),
        this.visibleImages.length > 0 && hint("image", VIEW.image)
      ];
    }
    return [...hints.filter(Boolean), `q/Esc: ${quit}`].join(" \xB7 ");
  }
};

// src/quick-open.ts
import { stat as stat3 } from "node:fs/promises";
import { homedir as homedir3 } from "node:os";
import { relative as relative4, resolve as resolve4, sep as sep4 } from "node:path";
import { fuzzyFind } from "@oh-my-pi/pi-natives";
var controls = /[\x00-\x1f\x7f-\x9f]/;
var QuickOpen = class {
  constructor(ui, theme, cwd, recent2, done) {
    this.ui = ui;
    this.theme = theme;
    this.cwd = cwd;
    this.done = done;
    this.input.onSubmit = () => {
      void this.choose();
    };
    void recent2.then((paths) => {
      if (this.closed) return;
      this.recent = paths.filter((path5) => !controls.test(path5)).slice(0, 20);
      this.loading = false;
      if (!this.input.getValue()) this.refresh();
      else this.ui.requestRender();
    }, (error) => {
      if (this.closed) return;
      this.loading = false;
      this.message = safeText(error.message);
      this.refresh();
    });
  }
  ui;
  theme;
  cwd;
  done;
  input = new LineInput();
  recent = [];
  candidates = [];
  previous;
  search;
  selected = 0;
  loading = true;
  message = "";
  closed = false;
  version = 0;
  _focused = true;
  get focused() {
    return this._focused;
  }
  set focused(value) {
    this._focused = value;
    this.input.focused = value;
  }
  invalidate() {
    this.input.invalidate();
  }
  dispose() {
    this.closed = true;
    this.version++;
    this.search?.abort();
  }
  displayPath(path5) {
    const local = relative4(this.cwd, path5);
    if (local && local !== ".." && !local.startsWith(`..${sep4}`) && !local.startsWith(sep4)) return local;
    const home = homedir3();
    if (path5.startsWith(`${home}${sep4}`)) return `~/${path5.slice(home.length + 1)}`;
    return path5;
  }
  refresh() {
    const value = this.input.getValue();
    this.version++;
    this.search?.abort();
    const candidates = value.length === 0 ? this.recent.map((path5) => ({ path: path5, value: serializeValue(path5), directory: false })) : (completePath(value, this.cwd) ?? []).flatMap((item) => {
      try {
        return [{ path: resolvePath(item.value, this.cwd), value: item.value, directory: item.label.endsWith("/") }];
      } catch {
        return [];
      }
    });
    const bare = value && !/^[~.'"]|[\\/]/.test(value);
    this.previous = bare && !candidates.length ? this.previous ?? this.candidates : void 0;
    this.candidates = candidates;
    this.selected = value.length ? -1 : candidates.length ? 0 : -1;
    if (bare) {
      this.search = new AbortController();
      void this.find(value, this.search.signal);
    }
    if (!this.closed) this.ui.requestRender();
  }
  async find(value, signal2) {
    const { path: word, line } = splitLocation(value);
    const result = await fuzzyFind({
      query: `/${word}`,
      path: this.cwd,
      cache: true,
      maxResults: 50,
      signal: signal2,
      timeoutMs: 1e3
    }).catch(() => void 0);
    if (signal2.aborted) return;
    this.previous = void 0;
    this.search = void 0;
    if (result) {
      const seen = new Set(this.candidates.map((item) => item.path));
      for (const match2 of result.matches) {
        if (controls.test(match2.path)) continue;
        const path5 = resolve4(this.cwd, match2.path);
        if (seen.has(path5)) continue;
        seen.add(path5);
        const directory = match2.isDirectory;
        const candidate = { path: path5, directory, value: serializeValue(path5, directory) };
        if (!directory && line !== void 0) {
          candidate.line = line;
          candidate.value = serializeLocation(path5, line);
        }
        this.candidates.push(candidate);
      }
    }
    this.ui.requestRender();
  }
  setValue(value) {
    this.input.setValue(safeText(value).replace(/[\n\t]/g, " "));
    this.input.handleInput("\x1B[F");
    this.message = "";
    this.refresh();
  }
  async choose() {
    if (this.closed) return;
    const version = ++this.version;
    const candidate = this.selected >= 0 ? this.candidates[this.selected] : void 0;
    const typed = this.input.getValue();
    if (!candidate && !typed) return;
    try {
      const { path: path5, line } = candidate ?? resolveTarget(typed, this.cwd);
      const info = await stat3(path5);
      if (this.closed || version !== this.version) return;
      if (info.isDirectory()) {
        if (candidate?.directory) this.setValue(candidate.value);
        else this.setValue(serializeValue(path5, true));
        return;
      }
      if (!info.isFile()) throw new Error("Choose a regular file");
      this.dispose();
      this.done(line === void 0 ? { path: path5 } : { path: path5, line });
    } catch (error) {
      if (!this.closed && version === this.version) {
        this.message = safeText(error.message);
        this.ui.requestRender();
      }
    }
  }
  handleInput(data) {
    if (this.closed) return;
    const id = motionId(keyOf(data)?.id ?? "");
    if (id === "escape") {
      if (this.input.getValue().length) this.setValue("");
      else {
        this.dispose();
        this.done(void 0);
      }
      return;
    }
    if (id === "ctrl+c" || id === "ctrl+g") {
      this.dispose();
      this.done(void 0);
      return;
    }
    if (id === "up" || id === "down") {
      const length = this.candidates.length;
      if (length) {
        this.selected = id === "down" ? Math.min(length - 1, this.selected + 1) : this.selected < 0 ? length - 1 : Math.max(0, this.selected - 1);
      }
      this.ui.requestRender();
      return;
    }
    if (id === "tab") {
      const candidate = this.candidates[this.selected < 0 ? 0 : this.selected];
      if (candidate) this.setValue(candidate.value);
      return;
    }
    if (id === "enter") {
      void this.choose();
      return;
    }
    const before = this.input.getValue();
    this.input.handleInput(data);
    const cleaned = safeText(this.input.getValue()).replace(/[\n\t]/g, " ");
    if (cleaned !== this.input.getValue()) this.input.setValue(cleaned);
    if (this.input.getValue() !== before) {
      this.message = "";
      this.refresh();
    } else this.ui.requestRender();
  }
  render(width) {
    width = Math.max(1, width);
    const inner = Math.max(1, width - 4);
    const visible = Math.max(1, Math.min(5, this.ui.size().rows - 8));
    const start = Math.max(0, this.selected - visible + 1);
    const text2 = this.input.getValue();
    const header = text2.length ? "Matching paths" : "Recent files in this session";
    const displayed = this.previous ?? this.candidates;
    const rows = displayed.slice(start, start + visible).map((item, index) => {
      const selected = start + index === this.selected;
      const label = `${selected ? ">" : " "} ${safeText(this.displayPath(item.path)).replace(/[\n\t]/g, " ")}${item.directory ? "/" : ""}`;
      return selected ? this.theme.fg("accent", label) : label;
    });
    if (!rows.length) rows.push(this.previous ? "Searching\u2026" : this.loading && !text2 ? "Loading recent files\u2026" : text2 ? "No suggestions \u2014 Enter opens the typed path" : "No recent files \u2014 type a path to open");
    while (rows.length < visible) rows.push("");
    const footer = this.message || `\u2191\u2193/C-p C-n select \xB7 Tab complete \xB7 Enter open \xB7 Esc ${text2 ? "clear" : "close"}`;
    const count = displayed.length ? ` \xB7 ${this.selected < 0 ? "\u2013" : this.selected + 1}/${displayed.length}` : "";
    const lines = [
      this.theme.fg("borderAccent", `\u256D${"\u2500".repeat(Math.max(0, width - 2))}\u256E`),
      this.theme.bold("Quick Open"),
      this.input.render(inner)[0] ?? "",
      this.theme.fg("muted", `${header}${count}`),
      ...rows,
      this.theme.fg(this.message ? "error" : "dim", footer.replace(/[\n\t]/g, " ")),
      this.theme.fg("borderAccent", `\u2570${"\u2500".repeat(Math.max(0, width - 2))}\u256F`)
    ];
    return lines.map((line, index) => this.theme.bg(
      "customMessageBg",
      truncateToWidth(index === 0 || index === lines.length - 1 ? line : `  ${line}`, width, "", true)
    ));
  }
};

// src/recents.ts
import { lstat as lstat3, realpath as realpath2, stat as stat4 } from "node:fs/promises";
import { homedir as homedir4 } from "node:os";
import { fileURLToPath as fileURLToPath3 } from "node:url";
import * as path2 from "node:path";
var MAX_RECENT_FILES = 20;
var MAX_ENTRIES = 2e3;
var MAX_CANDIDATES = 1e3;
var MAX_TEXT_CHARS = 262144;
var MAX_ARG_DEPTH = 2;
var MAX_ARRAY_ITEMS = 64;
var ARG_KEYS = ["path", "file", "filePath", "file_path"];
var VIEW_OPEN_TYPE = "pi-view-open";
var MENTION_RE = /\[[^[\]\n]*\]\(([^()\s]+)\)|`([^`\n]+)`|"([^"\n]+)"|'([^'\n]+)'|([^\s'"`()[\]<>|,;]+)/g;
var TRAILING_PUNCT_RE = /[.,;:!?)\]}>'"]/;
var WIN_DRIVE_RE = /^[A-Za-z]:[\\/]/;
var SCHEME_RE = /^[A-Za-z][A-Za-z0-9+.-]*:/;
var EXT_RE = /\.[A-Za-z][A-Za-z0-9]{0,11}$/;
function cleanMention(raw) {
  const text2 = raw.trim();
  let cursor = text2.length;
  while (cursor > 0 && TRAILING_PUNCT_RE.test(text2[cursor - 1])) cursor--;
  let cut2 = cursor;
  while (cursor > 0) {
    const end = cursor;
    while (cursor > 0 && text2.charCodeAt(cursor - 1) >= 48 && text2.charCodeAt(cursor - 1) <= 57) cursor--;
    if (cursor === end) break;
    if (text2[cursor - 1] === "L") cursor--;
    const separator = text2[cursor - 1];
    if (separator === ":" || separator === "#") cut2 = --cursor;
    else if (separator === "-") cursor--;
    else break;
  }
  while (cut2 > 0 && TRAILING_PUNCT_RE.test(text2[cut2 - 1])) cut2--;
  return text2.slice(0, cut2).trim();
}
function scanTextMentions(text2, out) {
  if (text2.length > MAX_TEXT_CHARS) text2 = text2.slice(-MAX_TEXT_CHARS);
  for (const m of text2.matchAll(MENTION_RE)) {
    const raw = m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[5];
    if (raw === void 0) continue;
    const s = cleanMention(raw);
    if (s === "") continue;
    const bare = m[5] !== void 0;
    if (bare && (s.startsWith("-") || !/[\\/]/.test(s) && !EXT_RE.test(s))) continue;
    out.push(s);
  }
}
function argMentions(args, depth, out) {
  if (depth > MAX_ARG_DEPTH || typeof args !== "object" || args === null || Array.isArray(args)) return;
  const obj = args;
  for (const key of ARG_KEYS) {
    const v = obj[key];
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) {
      const items = v.length > MAX_ARRAY_ITEMS ? v.slice(0, MAX_ARRAY_ITEMS) : v;
      for (const item of items) {
        if (typeof item === "string") out.push(item);
        else argMentions(item, depth + 1, out);
      }
    } else if (typeof v === "object" && v !== null) argMentions(v, depth + 1, out);
  }
}
function pushContentMentions(content, out) {
  if (typeof content === "string") {
    scanTextMentions(content, out);
    return;
  }
  if (!Array.isArray(content)) return;
  for (const block2 of content) {
    if (typeof block2 !== "object" || block2 === null) continue;
    const b = block2;
    if (b.type === "toolCall") argMentions(b.arguments, 0, out);
    else if (typeof b.text === "string") scanTextMentions(b.text, out);
  }
}
function entryMentions(entry) {
  if (typeof entry !== "object" || entry === null) return [];
  const e = entry;
  if (e.type === "custom") {
    if (e.customType !== VIEW_OPEN_TYPE) return [];
    const data = e.data;
    const p = typeof data === "object" && data !== null ? data.path : void 0;
    return typeof p === "string" ? [p] : [];
  }
  if (e.type === "compaction" || e.type === "branch_summary") {
    const out2 = [];
    if (typeof e.summary === "string") scanTextMentions(e.summary, out2);
    return out2.reverse();
  }
  if (e.type !== "message") return [];
  const msg = e.message;
  if (typeof msg !== "object" || msg === null) return [];
  const m = msg;
  const out = [];
  if (typeof m.command === "string") scanTextMentions(m.command, out);
  if (typeof m.output === "string") scanTextMentions(m.output, out);
  if (typeof m.fullOutputPath === "string") out.push(m.fullOutputPath);
  pushContentMentions(m.content, out);
  return out.reverse();
}
function toAbsolutePath(raw, cwd) {
  const s = raw;
  if (s === "") return null;
  if (WIN_DRIVE_RE.test(s)) return path2.resolve(s);
  const scheme = SCHEME_RE.exec(s);
  if (scheme) {
    const name = scheme[0].slice(0, -1).toLowerCase();
    if (name === "file") {
      try {
        return fileURLToPath3(s);
      } catch {
        return null;
      }
    }
    if (name.length === 1) return path2.resolve(cwd, s);
    return null;
  }
  const expanded = s === "~" ? homedir4() : s.startsWith("~/") ? path2.join(homedir4(), s.slice(2)) : s;
  return path2.resolve(cwd, expanded);
}
async function recentFiles(entries, cwd) {
  const out = [];
  const seenForms = /* @__PURE__ */ new Map();
  const seenReal = /* @__PURE__ */ new Set();
  let budget = MAX_CANDIDATES;
  const start = Math.max(0, entries.length - MAX_ENTRIES);
  for (let i = entries.length - 1; i >= start; i--) {
    const entry = entries[i];
    const exact = entry?.type === "custom" && entry.customType === VIEW_OPEN_TYPE;
    for (const raw of entryMentions(entry)) {
      const literal = exact || !/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(raw) ? path2.resolve(cwd, raw) : toAbsolutePath(raw, cwd);
      const forms = exact ? [literal] : [literal, toAbsolutePath(cleanMention(raw), cwd)];
      for (const abs of forms) {
        if (abs === null) continue;
        if (seenForms.has(abs)) {
          if (seenForms.get(abs)) break;
          continue;
        }
        if (budget-- <= 0) return out;
        let info;
        try {
          info = await lstat3(abs);
        } catch (error) {
          const code2 = error.code;
          const missing = code2 === "ENOENT" || code2 === "ENOTDIR" || code2 === "ENAMETOOLONG";
          seenForms.set(abs, !missing);
          if (!missing) break;
          continue;
        }
        seenForms.set(abs, true);
        if (info.isSymbolicLink()) {
          try {
            info = await stat4(abs);
          } catch {
            break;
          }
        }
        if (!info.isFile()) break;
        const rp = await realpath2(abs).catch(() => null);
        if (rp === null) break;
        if (!seenReal.has(rp)) {
          seenReal.add(rp);
          out.push(abs);
          if (out.length >= MAX_RECENT_FILES) return out;
        }
        break;
      }
    }
  }
  return out;
}

// src/mindmap/view.ts
import * as path4 from "node:path";
import { rasterizeSvg as rasterizeSvg2 } from "@oh-my-pi/pi-natives";
import { computed, effect, jsx, signal } from "@oh-my-pi/pi-tui";
import { activeTerminalDriver } from "@oh-my-pi/pi-tui/driver/session";
import { registerBlob, releaseBlob } from "@oh-my-pi/pi-tui/native/blobs";
import { padTo, truncate as truncate2, visibleWidth as visibleWidth2, wrap as wrap2 } from "@oh-my-pi/pi-tui/text/width";

// src/mindmap/flex.ts
var import_d3_flextree = __toESM(require_d3_flextree(), 1);

// src/mindmap/measure.ts
import { pieces } from "@oh-my-pi/pi-tui/text/width";
var FONT_PX = 16;
var LINE_PX = 20;
var CODE_FONT_PX = 14;
var SANS = "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', Helvetica, Arial, sans-serif";
var MONO = "Menlo, 'SF Mono', Consolas, 'DejaVu Sans Mono', monospace";
var HELVETICA = [
  278,
  278,
  355,
  556,
  556,
  889,
  667,
  191,
  333,
  333,
  389,
  584,
  278,
  333,
  278,
  278,
  556,
  556,
  556,
  556,
  556,
  556,
  556,
  556,
  556,
  556,
  278,
  278,
  584,
  584,
  584,
  556,
  1015,
  667,
  667,
  722,
  722,
  667,
  611,
  778,
  722,
  278,
  500,
  667,
  556,
  833,
  722,
  778,
  667,
  778,
  722,
  667,
  611,
  722,
  667,
  944,
  667,
  667,
  611,
  278,
  278,
  278,
  469,
  556,
  333,
  556,
  556,
  500,
  556,
  556,
  278,
  556,
  556,
  222,
  222,
  500,
  222,
  833,
  556,
  556,
  556,
  556,
  333,
  500,
  278,
  556,
  500,
  722,
  500,
  500,
  500,
  334,
  260,
  334,
  584
];
function narrowEm(text2, mono) {
  if (mono) return 0.6;
  const code2 = text2.codePointAt(0) ?? 0;
  if (text2.length === 1 && code2 >= 32 && code2 <= 126) return HELVETICA[code2 - 32] / 1e3;
  return 0.556;
}
function runFontPx(run2) {
  return run2.code ? CODE_FONT_PX : FONT_PX;
}
function textPx(text2, run2) {
  let narrow = 0;
  let wide = 0;
  for (const p of pieces(text2)) {
    if (p.escape || p.width === 0) continue;
    if (p.width === 2) wide += 1;
    else narrow += narrowEm(p.text, !!run2.code);
  }
  return (narrow * (run2.bold && !run2.code ? 1.06 : 1) + wide) * runFontPx(run2);
}
var CODE_PAD = 3.5;
function runPx(run2) {
  return textPx(run2.text, run2) + (run2.code ? CODE_PAD * 2 : 0);
}
function words(text2) {
  const out = [];
  let cur = "";
  for (const p of pieces(text2)) {
    if (p.escape) continue;
    if (p.width === 2) {
      if (cur) out.push(cur);
      out.push(p.text);
      cur = "";
    } else {
      cur += p.text;
      if (p.text === " ") {
        out.push(cur);
        cur = "";
      }
    }
  }
  if (cur) out.push(cur);
  return out;
}
function wrapRuns(runs, maxWidth) {
  const lines = [{ runs: [], width: 0 }];
  const push = (run2, text2) => {
    const line = lines[lines.length - 1];
    const last = line.runs[line.runs.length - 1];
    const piece = { ...run2, text: text2 };
    if (last && last.text && styleKey(last) === styleKey(piece)) {
      line.width -= runPx(last);
      last.text += text2;
      line.width += runPx(last);
    } else {
      line.runs.push(piece);
      line.width += runPx(piece);
    }
  };
  for (const run2 of runs) {
    const parts = run2.text.split("\n");
    parts.forEach((part, i) => {
      if (i > 0) lines.push({ runs: [], width: 0 });
      for (const word of maxWidth > 0 ? words(part) : [part]) {
        if (!word) continue;
        const line = lines[lines.length - 1];
        const w = textPx(word, run2);
        if (maxWidth > 0 && line.width > 0 && line.width + w > maxWidth && word.trim()) {
          const tail = line.runs[line.runs.length - 1];
          if (tail) {
            line.width -= runPx(tail);
            tail.text = tail.text.replace(/ +$/, "");
            line.width += runPx(tail);
          }
          lines.push({ runs: [], width: 0 });
        }
        push(run2, word);
      }
    });
  }
  return lines;
}
function styleKey(run2) {
  return `${run2.bold}|${run2.italic}|${run2.code}|${run2.strike}|${run2.mark}|${run2.math}|${run2.link}`;
}

// src/mindmap/flex.ts
var MAX_BLOCK_ROWS = 12;
var MAX_CODE_COLS = 72;
var CHECKBOX_PX = 20;
var CELL_PAD = 6;
var ROW_PX = LINE_PX + 2;
var CLASSIC = [{ scale: 1, padX: 8, padY: 0, gapX: 80, gapY: 5 }];
var CARDS = [
  { scale: 1.35, padX: 22, padY: 11, gapX: 84, gapY: 26 },
  { scale: 1.1, padX: 14, padY: 6, gapX: 56, gapY: 26 },
  { scale: 1, padX: 10, padY: 4, gapX: 44, gapY: 10 },
  { scale: 1, padX: 6, padY: 2, gapX: 44, gapY: 6 }
];
var BLOCK_CARD = { scale: 1, padX: 10, padY: 8 };
var CARD_MAX_WIDTH = 420;
var ROOT_DOT = 18;
function flexOptions(options, style = "classic") {
  const cards = style !== "classic";
  return {
    maxWidth: options.maxWidth ?? (cards ? CARD_MAX_WIDTH : 0),
    nodeMinHeight: options.nodeMinHeight ?? (cards ? LINE_PX : 16),
    cards,
    levels: (cards ? CARDS : CLASSIC).map((level) => ({
      ...level,
      padX: options.paddingX ?? level.padX,
      gapX: options.spacingHorizontal ?? level.gapX,
      gapY: options.spacingVertical ?? level.gapY
    }))
  };
}
var BADGE_GAP = 6;
function badgeWidth(hidden) {
  return 12 + 7 * String(hidden).length;
}
function bounds(order, cards = true) {
  let x1 = Infinity;
  let y1 = Infinity;
  let x2 = -Infinity;
  let y2 = -Infinity;
  for (const b of order) {
    const beside = cards && b.hidden ? BADGE_GAP + badgeWidth(b.hidden) : 0;
    x1 = Math.min(x1, b.x - beside);
    y1 = Math.min(y1, b.y);
    x2 = Math.max(x2, b.x + b.width + beside);
    y2 = Math.max(y2, b.y + b.height + (cards ? 0 : lineWidth(b.depth)));
  }
  return { x1, y1, x2, y2 };
}
function lineWidth(depth) {
  return 1 + 3 / 2 ** depth;
}
function cut(text2, max) {
  const chars = [...text2];
  return chars.length > max ? `${chars.slice(0, max - 1).join("")}\u2026` : text2;
}
function cellLine(runs) {
  const flat = runs.map((r) => ({ ...r, text: r.text.replace(/\n/g, " ") }));
  return wrapRuns(flat, 0)[0] ?? { runs: [], width: 0 };
}
function measure(node, options) {
  if (node.kind === "code" && node.code) {
    const all = node.code.lines;
    const shown = all.length > MAX_BLOCK_ROWS ? all.slice(0, MAX_BLOCK_ROWS - 1) : all;
    const lines2 = shown.map((l3) => cut(l3.replace(/\t/g, "  "), MAX_CODE_COLS));
    const more = all.length - shown.length;
    const rows = lines2.length + (more ? 1 : 0);
    let width2 = 0;
    for (const l3 of lines2) width2 = Math.max(width2, textPx(l3, { code: true }));
    if (more) width2 = Math.max(width2, textPx(`\u2026 +${more} \u884C`, { code: true }));
    return { content: { type: "code", lines: lines2, more }, size: [width2 + CODE_PAD * 2, rows * LINE_PX + CODE_PAD * 2] };
  }
  if (node.kind === "table" && node.table) {
    const header = node.table.header.map(cellLine);
    const all = node.table.rows.map((r) => r.map(cellLine));
    const rows = all.length > MAX_BLOCK_ROWS ? all.slice(0, MAX_BLOCK_ROWS - 1) : all;
    const more = all.length - rows.length;
    const columns = [];
    for (const row of [header, ...rows])
      row.forEach((cell, i) => columns[i] = Math.max(columns[i] ?? 0, cell.width + CELL_PAD * 2));
    const width2 = columns.reduce((a, b) => a + b, 0);
    const height2 = (1 + rows.length) * ROW_PX + (more ? LINE_PX : 0);
    return { content: { type: "table", columns, header, rows, more }, size: [width2, height2] };
  }
  const lines = node.runs.length ? wrapRuns(node.runs, options.maxWidth) : [];
  const lead = node.checked !== void 0 || node.kind === "image" ? CHECKBOX_PX : 0;
  let width = 0;
  for (const l3 of lines) width = Math.max(width, l3.width);
  if (lines.length || lead) width += lead;
  const height = Math.max(options.nodeMinHeight, Math.max(lines.length, lead ? 1 : 0) * LINE_PX);
  return {
    content: { type: "text", lines, checked: node.checked, image: node.kind === "image" },
    size: [width, height]
  };
}
function countDescendants(node) {
  let n2 = 0;
  for (const child of node.children) n2 += 1 + countDescendants(child);
  return n2;
}
function flexLayout(tree, collapsed, colours, options) {
  const { cards, levels } = options;
  const level = (depth) => levels[Math.min(depth, levels.length) - 1];
  const card = (node, depth) => {
    const block2 = node.kind === "code" || node.kind === "table";
    const { scale, padX, padY } = block2 && cards ? { ...level(depth), ...BLOCK_CARD } : level(depth);
    const label = cards && depth <= 2 && !block2 ? { ...node, runs: node.runs.map((r) => r.code ? r : { ...r, bold: true }) } : node;
    const { content, size: [w, h2] } = measure(label, options);
    if (w === 0) return { content, size: cards ? [ROOT_DOT, ROOT_DOT] : [0, h2], padX: 0, padY: 0, scale };
    return { content, size: [w * scale + padX * 2, h2 * scale + padY * 2], padX, padY, scale };
  };
  const build = (node, depth) => {
    const folded = collapsed.has(node.id) && node.children.length > 0;
    return {
      node,
      ...card(node, depth),
      depth,
      hidden: folded ? countDescendants(node) : 0,
      children: folded ? [] : node.children.map((c) => build(c, depth + 1))
    };
  };
  const layout = (0, import_d3_flextree.flextree)({
    children: (d) => d.children.length ? d.children : null,
    nodeSize: (n2) => {
      const [w, h2] = n2.data.size;
      return [h2, w + level(n2.data.depth).gapX];
    },
    spacing: (a, b) => {
      const { depth } = a.data;
      return level(depth).gapY * (a.parent === b.parent ? 1 : 2) + (cards ? 0 : lineWidth(depth));
    }
  });
  const top = layout.hierarchy(build(tree, 1));
  layout(top);
  const byId = /* @__PURE__ */ new Map();
  const toBox = (n2, parent) => {
    const height = n2.xSize;
    const y2 = n2.x - height / 2;
    const box = {
      node: n2.data.node,
      parent,
      children: [],
      depth: n2.data.depth,
      color: colours.get(n2.data.node.id) ?? "#888888",
      x: n2.y,
      y: y2,
      width: n2.data.size[0],
      height,
      mid: y2 + height / 2,
      padX: n2.data.padX,
      padY: n2.data.padY,
      scale: n2.data.scale,
      content: n2.data.content,
      hidden: n2.data.hidden
    };
    byId.set(box.node.id, box);
    box.children = (n2.children ?? []).map((c) => toBox(c, box));
    return box;
  };
  const root = toBox(top, void 0);
  const order = [...byId.values()].sort((a, b) => a.mid - b.mid || a.x - b.x);
  return { root, order, byId, ...bounds(order, cards) };
}
var MARGIN = 24;
function followBox(layout, view, box) {
  let { left, top } = view;
  if (box) {
    const m = Math.min(MARGIN, view.height / 4, view.width / 4);
    const right = box.x + Math.max(box.width, 12);
    const bottom = box.y + box.height + 4;
    if (bottom + m > top + view.height) top = bottom + m - view.height;
    if (box.y - m < top) top = box.y - m;
    if (right + m > left + view.width) left = right + m - view.width;
    if (box.x - m < left) left = box.x - m;
  }
  const clamp = (v, lo, hi) => hi < lo ? (lo + hi) / 2 : Math.max(lo, Math.min(v, hi));
  left = clamp(left, layout.x1 - MARGIN, layout.x2 + MARGIN - view.width);
  top = clamp(top, layout.y1 - MARGIN, layout.y2 + MARGIN - view.height);
  return { ...view, left, top };
}
function initialView(layout, width, height, box = layout.root) {
  return followBox(layout, { left: box.x + box.width / 2 - width / 2, top: box.mid - height / 2, width, height }, box);
}
function fitScale(layout, width, height) {
  return Math.min(width / (layout.x2 - layout.x1 + 2 * MARGIN), height / (layout.y2 - layout.y1 + 2 * MARGIN));
}
function strandedPick(layout, view, box) {
  const inSight = box.x < view.left + view.width && box.x + box.width > view.left && box.y < view.top + view.height && box.y + box.height > view.top;
  if (inSight) return void 0;
  const x2 = view.left + view.width / 2;
  const y2 = view.top + view.height / 2;
  const distance = (b) => Math.hypot(b.x + b.width / 2 - x2, b.mid - y2);
  return layout.order.reduce((a, b) => distance(b) < distance(a) ? b : a);
}

// src/mindmap/balanced.ts
function limb(branch) {
  const boxes = [];
  let top = Infinity;
  let bottom = -Infinity;
  const visit = (box) => {
    boxes.push(box);
    top = Math.min(top, box.y);
    bottom = Math.max(bottom, box.y + box.height);
    box.children.forEach(visit);
  };
  visit(branch);
  return { boxes, top, bottom };
}
var stackHeight = (limbs, gap) => limbs.reduce((sum, l3) => sum + l3.bottom - l3.top + gap, -gap);
function stack(limbs, mid, gap) {
  let y2 = mid - stackHeight(limbs, gap) / 2;
  for (const { boxes, top, bottom } of limbs) {
    for (const box of boxes) {
      box.y += y2 - top;
      box.mid += y2 - top;
    }
    y2 += bottom - top + gap;
  }
}
function balancedLayout(layout, gap) {
  const { root, order, byId } = layout;
  const limbs = root.children.map(limb);
  if (limbs.length < 2) return layout;
  let split = 1;
  let best = Infinity;
  for (let i = 1; i < limbs.length; i++) {
    const uneven = Math.abs(stackHeight(limbs.slice(0, i), gap) - stackHeight(limbs.slice(i), gap));
    if (uneven < best) {
      best = uneven;
      split = i;
    }
  }
  const left = limbs.slice(split);
  stack(limbs.slice(0, split), root.mid, gap);
  stack(left, root.mid, gap);
  for (const { boxes } of left) for (const box of boxes) box.x = 2 * root.x + root.width - box.x - box.width;
  order.sort((a, b) => a.mid - b.mid || a.x - b.x);
  return { root, order, byId, ...bounds(order) };
}

// src/mindmap/content.ts
function escapeXml(text2) {
  return text2.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").replace(/[&<>"]/g, (ch) => ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : "&quot;");
}
var n = (v) => Math.round(v * 10) / 10;
var BASELINE = 15;
function drawLine(line, x2, baseline, c, out) {
  let at2 = x2;
  for (const run2 of line.runs) {
    const w = runPx(run2);
    if (run2.code) out.push(`<rect x="${n(at2)}" y="${n(baseline - 13)}" width="${n(w)}" height="17" rx="2" fill="${c.codeBg}"/>`);
    if (run2.mark) out.push(`<rect x="${n(at2)}" y="${n(baseline - 14)}" width="${n(w)}" height="19" fill="${c.highlightBg}"/>`);
    out.push(runText(run2, run2.code ? at2 + CODE_PAD : at2, baseline, c));
    if (run2.strike) {
      const colour = run2.code ? c.codeText : run2.mark ? c.highlightText : run2.link ? c.link : c.text;
      out.push(`<line x1="${n(at2)}" y1="${n(baseline - 5)}" x2="${n(at2 + w)}" y2="${n(baseline - 5)}" stroke="${colour}" stroke-width="1.2"/>`);
    }
    at2 += w;
  }
}
function runText(run2, x2, y2, c) {
  const attrs = [];
  if (run2.code) attrs.push(`font-family="${MONO}" font-size="${CODE_FONT_PX}" fill="${c.codeText}"`);
  else if (run2.mark) attrs.push(`fill="${c.highlightText}"`);
  else if (run2.link) attrs.push(`fill="${c.link}"`);
  if (run2.math) attrs.push(`font-family="'Times New Roman', serif" font-style="italic"`);
  if (run2.bold) attrs.push(`font-weight="700"`);
  if (run2.italic) attrs.push(`font-style="italic"`);
  if (run2.link) attrs.push(`text-decoration="underline"`);
  return `<text x="${n(x2)}" y="${n(y2)}"${attrs.length ? ` ${attrs.join(" ")}` : ""}>${escapeXml(run2.text)}</text>`;
}
function drawContent(content, x2, y2, size, c, out, card) {
  if (content.type === "text") {
    if (content.checked !== void 0) {
      const fill = content.checked ? c.link : "none";
      const stroke = content.checked ? c.link : c.muted;
      out.push(`<rect x="${n(x2 + 1)}" y="${n(y2 + 3.5)}" width="13" height="13" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`);
      if (content.checked)
        out.push(`<path d="M${n(x2 + 4)},${n(y2 + 10)}l3,3l5,-6" fill="none" stroke="${c.tick}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`);
    } else if (content.image) {
      out.push(
        `<g fill="none" stroke="${c.muted}" stroke-width="1.3"><rect x="${n(x2 + 1)}" y="${n(y2 + 3.5)}" width="14" height="12" rx="2"/><path d="M${n(x2 + 3)},${n(y2 + 13.5)}l3.5,-4l2.5,2.5l2,-2l2,3.5"/></g>`
      );
    }
    const lead = content.checked !== void 0 || content.image ? CHECKBOX_PX : 0;
    content.lines.forEach((line, i) => drawLine(line, x2 + lead, y2 + BASELINE + i * LINE_PX, c, out));
    return;
  }
  if (content.type === "code") {
    if (!card) out.push(`<rect x="${n(x2)}" y="${n(y2)}" width="${n(size.width)}" height="${n(size.height)}" rx="3" fill="${c.codeBg}"/>`);
    const lines = content.lines.map(
      (l3, i) => `<text x="${n(x2 + CODE_PAD)}" y="${n(y2 + CODE_PAD + BASELINE - 1 + i * LINE_PX)}">${escapeXml(l3)}</text>`
    );
    if (content.more)
      lines.push(
        `<text x="${n(x2 + CODE_PAD)}" y="${n(y2 + CODE_PAD + BASELINE - 1 + content.lines.length * LINE_PX)}" fill="${c.muted}">\u2026 +${content.more} \u884C</text>`
      );
    out.push(`<g font-family="${MONO}" font-size="${CODE_FONT_PX}" fill="${c.codeText}" xml:space="preserve">${lines.join("")}</g>`);
    return;
  }
  const { columns, header, rows, more } = content;
  const width = columns.reduce((a, b) => a + b, 0);
  const height = (1 + rows.length) * ROW_PX;
  if (card) {
    for (let r = 1; r <= rows.length; r++)
      out.push(`<path d="M${n(x2)},${n(y2 + r * ROW_PX)}H${n(x2 + width)}" fill="none" stroke="${card}" stroke-opacity="${r === 1 ? 0.7 : 0.2}" stroke-width="${r === 1 ? 1.4 : 1}"/>`);
  } else {
    const grid = [`<rect x="${n(x2)}" y="${n(y2)}" width="${n(width)}" height="${n(height)}"/>`];
    let cx = x2;
    for (const w of columns.slice(0, -1)) {
      cx += w;
      grid.push(`<line x1="${n(cx)}" y1="${n(y2)}" x2="${n(cx)}" y2="${n(y2 + height)}"/>`);
    }
    for (let r = 1; r <= rows.length; r++) grid.push(`<line x1="${n(x2)}" y1="${n(y2 + r * ROW_PX)}" x2="${n(x2 + width)}" y2="${n(y2 + r * ROW_PX)}"/>`);
    out.push(`<g fill="none" stroke="${c.text}" stroke-opacity="0.45" stroke-width="1">${grid.join("")}</g>`);
  }
  [header, ...rows].forEach((row, r) => {
    let at2 = x2;
    row.forEach((cell, i) => {
      const line = r === 0 ? { ...cell, runs: cell.runs.map((run2) => ({ ...run2, bold: true })) } : cell;
      drawLine(line, at2 + CELL_PAD, y2 + r * ROW_PX + 1 + BASELINE, c, out);
      at2 += columns[i] ?? 0;
    });
  });
  if (more) out.push(`<text x="${n(x2 + CELL_PAD)}" y="${n(y2 + height + BASELINE)}" fill="${c.muted}">\u2026 +${more} \u884C</text>`);
}

// src/mindmap/fishbone.ts
var RIB = 52;
var GAP2 = 16;
var GUTTER_STEP = 12;
var SPINE_PX = 5;
var RIB_PX = 3;
var TWIG_PX = 2;
function lane(box) {
  const boxes = [];
  let width = 0;
  let maxDepth = box.depth;
  const visit = (item) => {
    boxes.push(item);
    width = Math.max(width, item.width);
    maxDepth = Math.max(maxDepth, item.depth);
    item.children.forEach(visit);
  };
  visit(box);
  return { boxes, width, gutter: (maxDepth - box.depth + 2) * GUTTER_STEP };
}
function fishboneLayout(layout) {
  const root = layout.root;
  root.y = -root.height / 2;
  root.mid = 0;
  let x2 = 0;
  for (const [index, child] of root.children.entries()) {
    const { boxes, width, gutter } = lane(child);
    const above = index % 2 === 0;
    let cursor = above ? -RIB : RIB;
    for (const box of boxes) {
      box.x = x2 + gutter + RIB;
      if (above) {
        box.y = cursor - box.height;
        cursor = box.y - GAP2;
      } else {
        box.y = cursor;
        cursor = box.y + box.height + GAP2;
      }
      box.mid = box.y + box.height / 2;
    }
    x2 += gutter + RIB + width + RIB + GAP2;
  }
  root.x = x2;
  layout.order.sort((a, b) => a.mid - b.mid || a.x - b.x);
  Object.assign(layout, bounds(layout.order));
  layout.x1 = Math.min(layout.x1, 0);
  return layout;
}
function fishboneStep(layout, from, key) {
  const { root } = layout;
  const dir = key === "up" || key === "left" ? -1 : 1;
  const sideways = key === "left" || key === "right";
  if (from === root) {
    if (sideways) return dir < 0 ? root.children.at(-1) : void 0;
    return root.children.findLast((rib2) => Math.sign(rib2.mid) === dir);
  }
  let rib = from;
  while (rib.parent && rib.parent !== root) rib = rib.parent;
  const at2 = root.children.indexOf(rib);
  if (sideways) return root.children[at2 + dir] ?? (dir > 0 ? root : void 0);
  const boxes = lane(rib).boxes.sort((a, b) => a.mid - b.mid);
  return boxes[boxes.indexOf(from) + dir];
}
function fishboneLinks(layout, visible) {
  const root = layout.root;
  if (!root.children.length) return "";
  const paths = [];
  const path5 = (points, color, width) => {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    if (!visible(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys))) return;
    const d = points.map(([x2, y2], i) => `${i ? "L" : "M"}${n(x2)},${n(y2)}`).join("");
    paths.push(`<path d="${d}" stroke="${escapeXml(color)}" stroke-width="${width}"/>`);
  };
  let spineStart = root.x;
  for (const child of root.children) {
    const endX = child.x + child.width;
    const ribX = endX + RIB;
    spineStart = Math.min(spineStart, ribX);
    path5([[ribX, root.mid], [endX, child.mid]], child.color, RIB_PX);
    const descend = (parent) => {
      if (parent.children.length === 0) return;
      const gutterX = parent.x - (parent.depth - child.depth + 2) * GUTTER_STEP;
      if (parent.children.length === 1) {
        const item = parent.children[0];
        path5([[parent.x, parent.mid], [gutterX, parent.mid], [gutterX, item.mid], [item.x, item.mid]], item.color, TWIG_PX);
      } else {
        const last = parent.children[parent.children.length - 1];
        path5([[parent.x, parent.mid], [gutterX, parent.mid], [gutterX, last.mid]], parent.color, TWIG_PX);
        for (const item of parent.children) {
          path5([[gutterX, item.mid], [item.x, item.mid]], item.color, TWIG_PX);
        }
      }
      for (const item of parent.children) descend(item);
    };
    descend(child);
  }
  const ribs = paths.splice(0);
  path5([[spineStart, root.mid], [root.x, root.mid]], root.color, SPINE_PX);
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${paths.join("")}${ribs.join("")}</g>`;
}

// src/mindmap/model.ts
var MAP_STYLES = ["balanced", "branch", "tree", "fishbone", "classic"];
function plainText(runs) {
  return runs.map((r) => r.text).join("");
}
var CATEGORY10 = [
  "#1f77b4",
  "#ff7f0e",
  "#2ca02c",
  "#d62728",
  "#9467bd",
  "#8c564b",
  "#e377c2",
  "#7f7f7f",
  "#bcbd22",
  "#17becf"
];
var CARD_PALETTE = {
  dark: ["#5468e8", "#7aa2f7", "#ff9e64", "#9ece6a", "#f7768e", "#bb9af7", "#2ac3de", "#e0af68", "#73daca"],
  light: ["#2f55d4", "#3461c9", "#b4530a", "#3f7a1f", "#c22f55", "#7a45c9", "#0b7490", "#8a6100", "#0f766e"]
};
function nodeColours(root, options, builtin = CATEGORY10) {
  const palette = options.color?.length ? options.color : builtin;
  const freeze = options.colorFreezeLevel && options.colorFreezeLevel > 0 ? options.colorFreezeLevel : Infinity;
  const scale = /* @__PURE__ */ new Map();
  const out = /* @__PURE__ */ new Map();
  const visit = (node, path5) => {
    const key = path5.slice(0, freeze).join("/");
    let index = scale.get(key);
    if (index === void 0) scale.set(key, index = scale.size);
    out.set(node.id, palette[index % palette.length]);
    for (const child of node.children) visit(child, [...path5, child.id]);
  };
  visit(root, [root.id]);
  return out;
}
function initialFolded(root, options) {
  const level = options.initialExpandLevel ?? -1;
  const out = /* @__PURE__ */ new Set();
  const visit = (node, depth, inFoldAll) => {
    if (node.children.length > 0 && (node.fold > 0 || inFoldAll || level >= 0 && depth >= level)) out.add(node.id);
    for (const child of node.children) visit(child, depth + 1, inFoldAll || node.fold === 2);
  };
  visit(root, 1, false);
  return out;
}

// src/mindmap/cards.ts
var ROOT_END = /* @__PURE__ */ new Map([
  [CARD_PALETTE.dark[0], "#8250ea"],
  [CARD_PALETTE.light[0], "#6d3fd1"]
]);
function cardColours(text2, dark) {
  const highlight = { highlightBg: "#ffeaa7", highlightText: "#333333" };
  return dark ? { text: text2, open: "none", link: "#7dcfff", codeBg: "#ffffff1f", codeText: "#c0caf5", tick: "#16161e", ...highlight } : { text: text2, open: "none", link: "#0b6bcb", codeBg: "#0000000f", codeText: "#444b6a", tick: "#ffffff", ...highlight };
}
var DARK_TEXT = "#16161e";
function textOn(fill) {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(fill)?.[1];
  if (!hex) return "#ffffff";
  const step = hex.length / 3;
  const [r, g, b] = [0, 1, 2].map((i) => {
    const part = hex.slice(i * step, (i + 1) * step);
    const v = Number.parseInt(step === 1 ? part + part : part, 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.197 ? DARK_TEXT : "#ffffff";
}
function onSolid(c, fill) {
  const text2 = textOn(fill);
  return { ...c, text: text2, muted: text2, link: text2, codeText: text2, codeBg: text2 === DARK_TEXT ? "#0000001f" : "#ffffff2e", tick: escapeXml(fill) };
}
var RIBBON_STEPS = 32;
function ribbon(x0, y0, x1, y1, from, to) {
  const mx = (x0 + x1) / 2;
  const near = [];
  const far = [];
  for (let i = 0; i <= RIBBON_STEPS; i++) {
    const t = i / RIBBON_STEPS;
    const u = 1 - t;
    const x2 = u ** 3 * x0 + 3 * u * t * mx + t ** 3 * x1;
    const y2 = u * u * (u + 3 * t) * y0 + t * t * (t + 3 * u) * y1;
    const dx = u * u * (mx - x0) + t * t * (x1 - mx);
    const dy = 2 * u * t * (y1 - y0);
    const half = (from + (to - from) * t) / 2 / (Math.hypot(dx, dy) || 1);
    near.push(`${n(x2 - dy * half)},${n(y2 + dx * half)}`);
    far.push(`${n(x2 + dy * half)},${n(y2 - dx * half)}`);
  }
  return `M${near.join("L")}L${far.reverse().join("L")}Z`;
}
var leftward = (b) => b.parent !== void 0 && b.x < b.parent.x;
function curvedLinks(layout, visible, limbs, twigs) {
  for (const b of layout.order) {
    for (const child of b.children) {
      const left = leftward(child);
      const sx = left ? b.x : b.x + b.width;
      const tx = left ? child.x + child.width : child.x;
      if (!visible(sx, b.mid, tx, child.mid)) continue;
      const color = escapeXml(child.color);
      if (b === layout.root) limbs.push(`<path d="${ribbon(sx, b.mid, tx, child.mid, 6, 2.6)}" fill="${color}"/>`);
      else {
        const mx = n((sx + tx) / 2);
        twigs.push(`<path d="M${n(sx)},${n(b.mid)}C${mx},${n(b.mid)} ${mx},${n(child.mid)} ${n(tx)},${n(child.mid)}" fill="none" stroke="${color}" stroke-width="2"/>`);
      }
    }
  }
}
function trunkLinks(layout, visible, limbs, twigs) {
  for (const b of layout.order) {
    if (!b.children.length) continue;
    const out = b === layout.root ? limbs : twigs;
    const width = b === layout.root ? 3 : 2;
    const sx = b.x + b.width;
    const sy = b.mid;
    const tx = b.children[0].x;
    const trunkX = (sx + tx) / 2;
    const elbow = Math.min(10, (tx - trunkX) / 2);
    const elbowStart = (ty) => ty - Math.sign(ty - sy) * Math.min(elbow, Math.abs(ty - sy));
    let top = sy;
    let bottom = sy;
    for (const child of b.children) {
      const start = elbowStart(child.mid);
      top = Math.min(top, start);
      bottom = Math.max(bottom, start);
    }
    const color = escapeXml(b.color);
    if (visible(sx, sy, trunkX, sy)) out.push(`<path d="M${n(sx)},${n(sy)}H${n(trunkX)}" fill="none" stroke="${color}" stroke-width="${width}"/>`);
    if (top !== bottom && visible(trunkX, top, trunkX, bottom))
      out.push(`<path d="M${n(trunkX)},${n(top)}V${n(bottom)}" fill="none" stroke="${color}" stroke-width="${width}"/>`);
    for (const child of b.children) {
      const ty = child.mid;
      const start = elbowStart(ty);
      if (!visible(trunkX, start, tx, ty)) continue;
      const bend = start === ty ? "" : `Q${n(trunkX)},${n(ty)} ${n(trunkX + Math.abs(ty - start))},${n(ty)}`;
      out.push(`<path d="M${n(trunkX)},${n(start)}${bend}H${n(tx)}" fill="none" stroke="${escapeXml(child.color)}" stroke-width="${width}"/>`);
    }
  }
}
function drawCards(layout, visible, { selectedId, matches }, c, style) {
  const limbs = [];
  const twigs = [];
  const cards = [];
  const labels = [];
  if (style === "fishbone") limbs.push(fishboneLinks(layout, visible));
  else if (style === "tree") trunkLinks(layout, visible, limbs, twigs);
  else curvedLinks(layout, visible, limbs, twigs);
  const rootEnd = ROOT_END.get(layout.root.color);
  for (const b of layout.order) {
    const badge = b.hidden ? badgeWidth(b.hidden) : 0;
    if (!visible(b.x - BADGE_GAP - badge, b.y - 8, b.x + b.width + BADGE_GAP + badge, b.y + b.height + 8)) continue;
    const color = escapeXml(b.color);
    const block2 = b.content.type !== "text";
    const radius = block2 ? 8 : Math.min(b.height / 2, b.depth === 1 ? 14 : 10);
    const rect = (grow, paint) => cards.push(`<rect x="${n(b.x - grow)}" y="${n(b.y - grow)}" width="${n(b.width + 2 * grow)}" height="${n(b.height + 2 * grow)}" rx="${n(radius + grow)}" ${paint}/>`);
    const selected = b.node.id === selectedId;
    if (selected || matches.has(b.node.id)) {
      const paint = selected ? c.accent : c.mark;
      rect(3.5, `fill="${paint}" fill-opacity="0.2" stroke="${paint}" stroke-width="${selected ? 2 : 1.2}"`);
    }
    let inner = c;
    if (block2) rect(0, `fill="${color}" fill-opacity="0.07" stroke="${color}" stroke-opacity="0.4" stroke-width="1"`);
    else if (b.depth <= 2) {
      rect(0, `fill="${b === layout.root && rootEnd ? "url(#root)" : color}"`);
      inner = onSolid(c, b.color);
    } else if (b.depth === 3) rect(0, `fill="${color}" fill-opacity="0.15"`);
    if (badge) {
      const left = style === "fishbone" ? b.depth === 2 : leftward(b);
      const x2 = left ? b.x - BADGE_GAP - badge : b.x + b.width + BADGE_GAP;
      cards.push(
        `<rect x="${n(x2)}" y="${n(b.mid - 9)}" width="${badge}" height="18" rx="9" fill="${color}" fill-opacity="0.2" stroke="${color}"/>`,
        `<text x="${n(x2 + badge / 2)}" y="${n(b.mid + 4.2)}" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="700" fill="${color}">${b.hidden}</text>`
      );
    }
    const label = [];
    const size = { width: (b.width - 2 * b.padX) / b.scale, height: (b.height - 2 * b.padY) / b.scale };
    drawContent(b.content, 0, 0, size, inner, label, color);
    const zoom = b.scale === 1 ? "" : ` scale(${b.scale})`;
    labels.push(`<g transform="translate(${n(b.x + b.padX)},${n(b.y + b.padY)})${zoom}" fill="${inner.text}">${label.join("")}</g>`);
  }
  const gradient = rootEnd ? `<defs><linearGradient id="root" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${escapeXml(layout.root.color)}"/><stop offset="1" stop-color="${rootEnd}"/></linearGradient></defs>` : "";
  return [
    gradient,
    // Group opacity: links leaving one card overlap, and must not add up.
    twigs.length ? `<g opacity="0.8">${twigs.join("")}</g>` : "",
    limbs.join(""),
    cards.join(""),
    `<g font-family="${SANS}" font-size="16" xml:space="preserve">${labels.join("")}</g>`
  ].join("");
}

// src/mindmap/export.ts
import { writeFile as writeFile2 } from "node:fs/promises";
import * as path3 from "node:path";
import { rasterizeSvg } from "@oh-my-pi/pi-natives";

// src/mindmap/tags.ts
var KEYS = "asdfghjklqwertyuiopzxcvbnm";
var MAX_TAGS = KEYS.length ** 2;
function tagLabels(count) {
  const pairs = Math.max(0, Math.ceil((count - KEYS.length) / (KEYS.length - 1)));
  const singles = [...KEYS.slice(0, KEYS.length - pairs)];
  return [...singles, ...[...KEYS.slice(KEYS.length - pairs)].flatMap((a) => [...KEYS].map((b) => a + b))].slice(0, count);
}
function assign(nodes) {
  const labels = tagLabels(Math.min(nodes.length, MAX_TAGS));
  return new Map(labels.map((label, i) => [nodes[i].node.id, label]));
}
function spot(box, view, row, letters) {
  const width = (0.4 + 0.42 * letters) * row;
  const height = 0.95 * row;
  const within = (v, from, size, own) => Math.max(from + own / 2, Math.min(v, from + size - own / 2));
  return {
    x: within(box.x, view.left, view.width, width),
    y: within(box.y + Math.min(box.height / 2, 0.6 * row), view.top, view.height, height),
    width,
    height
  };
}
function pictureTags(layout, view, row, selectedId) {
  const placed = [];
  const inSight = layout.order.filter(
    (b) => b.node.id !== selectedId && b.x < view.left + view.width && b.x + b.width > view.left && b.y < view.top + view.height && b.y + b.height > view.top
  );
  return assign(
    inSight.sort((a, b) => a.depth - b.depth).filter((box) => {
      const { x: x2, y: y2, width, height } = spot(box, view, row, 2);
      if (placed.some((p) => Math.abs(p.x - x2) < width && Math.abs(p.y - y2) < height)) return false;
      placed.push({ x: x2, y: y2 });
      return true;
    })
  );
}
function textTags(layout, view, selectedId) {
  return assign(
    layout.order.filter((p) => p.node.id !== selectedId && p.y >= view.top && p.y < view.top + view.height && p.x < view.left + view.width - 1 && p.x + p.w > view.left).sort((a, b) => a.depth - b.depth)
  );
}
function drawTags(layout, view, row, labels, c) {
  const out = [];
  for (const [id, label] of labels) {
    const box = layout.byId.get(id);
    if (!box) continue;
    const { x: x2, y: y2, width, height } = spot(box, view, row, label.length);
    out.push(
      `<rect x="${n(x2 - width / 2)}" y="${n(y2 - height / 2)}" width="${n(width)}" height="${n(height)}" rx="${n(0.2 * row)}" fill="${c.mark}"/>`,
      `<text x="${n(x2)}" y="${n(y2 + 0.24 * row)}">${label}</text>`
    );
  }
  return `<g font-family="${MONO}" font-size="${n(0.7 * row)}" font-weight="bold" text-anchor="middle" fill="${textOn(c.mark)}">${out.join("")}</g>`;
}

// src/mindmap/svg.ts
function markmapColours(text2, dark) {
  return dark ? { text: text2, open: "#444444", link: "#0097e6", codeBg: "#1a1b26", codeText: "#dddddd", highlightBg: "#ffeaa7", highlightText: "#333333", tick: "#ffffff" } : { text: text2, open: "#ffffff", link: "#0097e6", codeBg: "#f0f0f0", codeText: "#555555", highlightBg: "#ffeaa7", highlightText: "#333333", tick: "#ffffff" };
}
function drawMarkmap(layout, visible, { selectedId, matches }, c) {
  const links = [];
  const lines = [];
  const circles = [];
  const marks = [];
  const labels = [];
  for (const b of layout.order) {
    const lw = lineWidth(b.depth);
    const sx = b.x + b.width;
    const sy = b.y + b.height + lw / 2;
    for (const child of b.children) {
      const tx = child.x;
      const ty = child.y + child.height + lineWidth(child.depth) / 2;
      if (!visible(sx, sy, tx, ty)) continue;
      const mx = (sx + tx) / 2;
      links.push(`<path d="M${n(sx)},${n(sy)}C${n(mx)},${n(sy)} ${n(mx)},${n(ty)} ${n(tx)},${n(ty)}" stroke="${escapeXml(child.color)}" stroke-width="${n(lineWidth(child.depth))}"/>`);
    }
    if (!visible(b.x - 8, b.y - 8, b.x + b.width + 8, b.y + b.height + 8)) continue;
    const color = escapeXml(b.color);
    if (b.width > 0) lines.push(`<line x1="${n(b.x - 1)}" y1="${n(sy)}" x2="${n(sx + 2)}" y2="${n(sy)}" stroke="${color}" stroke-width="${n(lw)}"/>`);
    if (b.node.children.length > 0) {
      const fill = b.hidden > 0 ? color : c.open;
      circles.push(`<circle cx="${n(sx)}" cy="${n(sy)}" r="6" fill="${fill}" stroke="${color}" stroke-width="1.5"/>`);
    }
    const selected = b.node.id === selectedId;
    if (selected || matches.has(b.node.id)) {
      const fill = selected ? c.accent : c.mark;
      const pad = 4;
      const w = Math.max(b.width, 12);
      const outline = selected ? ` stroke="${fill}" stroke-width="1.5"` : "";
      marks.push(
        `<rect x="${n(b.x - pad)}" y="${n(b.y - pad)}" width="${n(w + 2 * pad)}" height="${n(b.height + lw + 2 * pad)}" rx="4" fill="${fill}" fill-opacity="${selected ? 0.22 : 0.3}"${outline}/>`
      );
    }
    drawContent(b.content, b.x + b.padX, b.y, { width: b.width - 2 * b.padX, height: b.height }, c, labels);
  }
  return [
    marks.join(""),
    `<g fill="none">${links.join("")}${lines.join("")}</g>`,
    circles.join(""),
    `<g font-family="${SANS}" font-size="16" fill="${c.text}" xml:space="preserve">${labels.join("")}</g>`
  ].join("");
}
var SLACK = 40;
function mindmapSvg(layout, view, pixels, selectedId, matches, colours, style = "classic", background, tags) {
  const c = Object.fromEntries(Object.entries(colours).map(([key, value]) => [key, escapeXml(value)]));
  const left = view.left - SLACK;
  const top = view.top - SLACK;
  const right = view.left + view.width + SLACK;
  const bottom = view.top + view.height + SLACK;
  const visible = (x1, y1, x2, y2) => Math.max(x1, x2) >= left && Math.min(x1, x2) <= right && Math.max(y1, y2) >= top && Math.min(y1, y2) <= bottom;
  const emphasis = { selectedId, matches };
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${pixels.w}" height="${pixels.h}" viewBox="${n(view.left)} ${n(view.top)} ${n(view.width)} ${n(view.height)}">`,
    background ? `<rect x="${n(left)}" y="${n(top)}" width="${n(right - left)}" height="${n(bottom - top)}" fill="${escapeXml(background)}"/>` : "",
    style === "classic" ? drawMarkmap(layout, visible, emphasis, c) : drawCards(layout, visible, emphasis, c, style),
    tags ? drawTags(layout, view, tags.row, tags.labels, c) : "",
    "</svg>"
  ].join("");
}

// src/mindmap/export.ts
var MAX_RASTER_PIXELS = 16777216;
var EXPORT_SCALE = 2;
var EXPORT_MARGIN = 32;
function exportFrame(layout) {
  const width = layout.x2 - layout.x1 + 2 * EXPORT_MARGIN;
  const height = layout.y2 - layout.y1 + 2 * EXPORT_MARGIN;
  const scale = Math.min(EXPORT_SCALE, Math.sqrt(MAX_RASTER_PIXELS / (width * height)));
  const pixels = { w: Math.floor(width * scale), h: Math.floor(height * scale) };
  const view = { left: layout.x1 - EXPORT_MARGIN, top: layout.y1 - EXPORT_MARGIN, width, height };
  return { view, pixels, scale };
}
async function writeBeside(source, data) {
  const base = path3.join(path3.dirname(source), `${path3.parse(source).name}.mindmap`);
  for (let i = 1; ; i++) {
    const target = `${base}${i === 1 ? "" : `-${i}`}.png`;
    try {
      await writeFile2(target, data, { flag: "wx" });
      return target;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }
}
async function exportPng(source, layout, colours, style, background) {
  const { view, pixels, scale } = exportFrame(layout);
  const svg = mindmapSvg(layout, view, pixels, void 0, /* @__PURE__ */ new Set(), colours, style, background);
  const png = await rasterizeSvg(new TextEncoder().encode(svg), pixels.w, pixels.h);
  return { file: await writeBeside(source, png), scale };
}

// src/mindmap/layout.ts
import { singleLine, stripControl } from "@oh-my-pi/pi-tui/text/sanitize";
import { pieces as pieces2 } from "@oh-my-pi/pi-tui/text/width";
var MAX_LABEL_CELLS = 36;
var TEXT_GUTTER = 4;
var clean = (text2) => singleLine(stripControl(text2));
function displayText(node) {
  switch (node.kind) {
    case "code": {
      const first = node.code?.lines.find((l3) => l3.trim()) ?? "";
      return clean(`${node.code?.lang ? `\u27E8${node.code.lang}\u27E9 ` : ""}${first.trim()}`) || "\u27E8code\u27E9";
    }
    case "table":
      return clean(`\u25A6 ${(node.table?.header ?? []).map(plainText).join(" \u2502 ")}`);
    case "image":
      return clean(`\u25A3 ${plainText(node.runs)}`);
    default: {
      const text2 = clean(plainText(node.runs)).trim();
      const box = node.checked === void 0 ? "" : node.checked ? "\u2611 " : "\u2610 ";
      return box + text2 || (node.kind === "root" ? "\u25EF" : "\uFF08\u7A7A\uFF09");
    }
  }
}
function labelRuns(node) {
  if (node.kind !== "root" && node.kind !== "heading" && node.kind !== "item") {
    return [{ text: displayText(node), code: node.kind === "code" || void 0 }];
  }
  const runs = node.runs.map((r) => ({ ...r, text: clean(r.text) })).filter((r) => r.text);
  if (runs.length === 0) return [{ text: displayText(node) }];
  if (node.checked !== void 0) runs.unshift({ text: node.checked ? "\u2611 " : "\u2610 " });
  return runs;
}
function cellsOf(text2) {
  return pieces2(text2).filter((p) => !p.escape && p.width > 0);
}
function widthOf(text2) {
  let w = 0;
  for (const p of cellsOf(text2)) w += p.width;
  return w;
}
function truncateRuns(runs, max) {
  let total = 0;
  for (const r of runs) total += widthOf(r.text);
  if (total <= max) return runs;
  const out = [];
  let width = 0;
  for (const run2 of runs) {
    let text2 = "";
    for (const p of cellsOf(run2.text)) {
      if (width + p.width > max - 1) break;
      text2 += p.text;
      width += p.width;
    }
    if (text2) out.push({ ...run2, text: text2 });
    if (text2 !== run2.text) break;
  }
  out.push({ text: "\u2026" });
  return out;
}
function countDescendants2(node) {
  let n2 = 0;
  for (const child of node.children) n2 += 1 + countDescendants2(child);
  return n2;
}
function labelOf(node, collapsed) {
  const label = truncateRuns(labelRuns(node), MAX_LABEL_CELLS);
  const hidden = collapsed ? countDescendants2(node) : 0;
  return { label, more: hidden > 0 ? ` +${hidden}` : "" };
}
function layoutTree(tree, collapsed, colours) {
  let nextRow = 0;
  const byId = /* @__PURE__ */ new Map();
  const gutter = TEXT_GUTTER;
  const place = (node, parent, depth, x2) => {
    const isCollapsed = collapsed.has(node.id) && node.children.length > 0;
    const { label, more } = labelOf(node, isCollapsed);
    const w = label.reduce((a, r) => a + widthOf(r.text), 0) + widthOf(more);
    const color = colours.get(node.id) ?? "#888888";
    const placed = { node, parent, depth, color, x: x2, y: 0, mid: 0, w, label, more, children: [] };
    byId.set(node.id, placed);
    const kids = isCollapsed ? [] : node.children;
    if (kids.length === 0) {
      placed.y = placed.mid = nextRow++;
      return placed;
    }
    kids.forEach((kid, i) => {
      if (depth === 0 && i > 0 && (kid.children.length > 0 || kids[i - 1].children.length > 0)) nextRow++;
      placed.children.push(place(kid, placed, depth + 1, x2 + w + gutter));
    });
    placed.y = placed.mid = Math.floor((placed.children[0].y + placed.children[placed.children.length - 1].y) / 2);
    return placed;
  };
  const root = place(tree, void 0, 0, 0);
  const height = Math.max(nextRow, 1);
  let width = 0;
  for (const p of byId.values()) width = Math.max(width, p.x + p.w + (p.children.length ? gutter : 0));
  const rows = Array.from({ length: height }, () => new Array(width));
  const put = (y2, x2, text2, role, color, id, style) => {
    let col = x2;
    for (const p of cellsOf(text2)) {
      rows[y2][col] = { ch: p.text, role, color, id, style };
      if (p.width === 2) rows[y2][col + 1] = null;
      col += p.width;
    }
    return col;
  };
  for (const p of byId.values()) {
    let col = p.x;
    for (const run2 of p.label) {
      const { text: text2, ...style } = run2;
      col = put(p.y, col, text2, p.node.kind, p.color, p.node.id, Object.keys(style).length ? style : void 0);
    }
    if (p.more) put(p.y, col, p.more, "more", p.color, p.node.id);
    if (p.children.length === 0) continue;
    const kids = p.children;
    const first = kids[0].y;
    const last = kids[kids.length - 1].y;
    const jx = p.x + p.w + gutter - 2;
    for (let x2 = p.x + p.w + 1; x2 < jx; x2++) put(p.y, x2, "\u2500", "line", p.color);
    for (let y2 = first; y2 <= last; y2++) {
      const child = kids.find((c) => c.y === y2);
      const isParent = y2 === p.y;
      let ch = "\u2502";
      if (first === last) ch = "\u2500";
      else if (y2 === first) ch = isParent ? "\u252C" : "\u256D";
      else if (y2 === last) ch = isParent ? "\u2534" : "\u2570";
      else if (child && isParent) ch = "\u253C";
      else if (child) ch = "\u251C";
      else if (isParent) ch = "\u2524";
      const owner = child ?? (isParent ? void 0 : y2 < p.y ? kids.findLast((c) => c.y < y2) : kids.find((c) => c.y > y2));
      put(y2, jx, ch, "line", owner?.color ?? p.color);
      if (child) for (let x2 = jx + 1; x2 < child.x; x2++) put(y2, x2, "\u2500", "line", child.color);
    }
  }
  const order = [...byId.values()].sort((a, b) => a.y - b.y || a.x - b.x);
  return { root, order, byId, width, height, rows };
}
function follow(layout, view, p) {
  let { top, left } = view;
  if (p) {
    const margin = Math.min(2, Math.floor(view.height / 4));
    if (p.y < top + margin) top = p.y - margin;
    if (p.y >= top + view.height - margin) top = p.y - view.height + margin + 1;
    if (p.x < left) left = p.x;
    if (p.x + p.w > left + view.width) left = Math.min(p.x, p.x + p.w - view.width);
  }
  top = Math.max(0, Math.min(top, layout.height - view.height));
  left = Math.max(0, Math.min(left, layout.width - view.width));
  return { ...view, top: Math.max(0, top), left: Math.max(0, left) };
}
function strandedPlace(layout, view, p) {
  if (p.y >= view.top && p.y < view.top + view.height && p.x < view.left + view.width && p.x + p.w > view.left) return void 0;
  const x2 = view.left + view.width / 2;
  const y2 = view.top + view.height / 2;
  const distance = (q2) => Math.hypot(q2.x + q2.w / 2 - x2, (q2.y - y2) * 2);
  return layout.order.reduce((a, b) => distance(b) < distance(a) ? b : a);
}
function styleKey2(s) {
  return s ? `${s.bold}${s.italic}${s.code}${s.strike}${s.mark}${s.math}${!!s.link}` : "";
}
function renderViewport(layout, view, selectedId, matches, paint, tags) {
  const out = [];
  const tagged = /* @__PURE__ */ new Map();
  for (const [id, tag] of tags ?? []) {
    const p = layout.byId.get(id);
    if (!p) continue;
    const row = tagged.get(p.y) ?? layout.rows[p.y].slice();
    tagged.set(p.y, row);
    const from = Math.max(p.x, view.left);
    if (row[from] === null) row[from - 1] = void 0;
    if (row[from + tag.length] === null) row[from + tag.length] = void 0;
    for (let i = 0; i < tag.length; i++) row[from + i] = { ch: tag[i], role: "tag", color: p.color };
  }
  for (let r = 0; r < view.height; r++) {
    const row = tagged.get(view.top + r) ?? layout.rows[view.top + r];
    let line = "";
    let run2 = "";
    let runKey = "";
    let runAttrs;
    const flush = () => {
      if (run2) line += paint(run2, runAttrs);
      run2 = "";
    };
    for (let c = 0; c < view.width; c++) {
      const col = view.left + c;
      const cell = row?.[col];
      let ch = " ";
      let attrs;
      if (cell === null) {
        if (c > 0) continue;
      } else if (cell) {
        const wide = row[col + 1] === null;
        if (!(wide && c === view.width - 1)) {
          ch = cell.ch;
          attrs = {
            role: cell.role,
            color: cell.color,
            selected: cell.id !== void 0 && cell.id === selectedId && cell.role !== "line",
            match: cell.id !== void 0 && matches.has(cell.id) && cell.role !== "line",
            style: cell.style
          };
        }
      }
      const key = attrs ? `${attrs.role}|${attrs.color}|${attrs.selected}|${attrs.match}|${styleKey2(attrs.style)}` : "";
      if (key !== runKey) {
        flush();
        runKey = key;
        runAttrs = attrs;
      }
      run2 += ch;
    }
    flush();
    out.push(line);
  }
  return out;
}
function parentIndex(tree) {
  const parents = /* @__PURE__ */ new Map();
  const visit = (node, parent) => {
    parents.set(node.id, parent);
    for (const child of node.children) visit(child, node);
  };
  visit(tree, void 0);
  return parents;
}
function onlyBranch(id, parents) {
  const under = /* @__PURE__ */ new Set([id]);
  const above = /* @__PURE__ */ new Set();
  for (let p = parents.get(id); p; p = parents.get(p.id)) above.add(p.id);
  const out = /* @__PURE__ */ new Set();
  for (const [child, parent] of parents) {
    if (!parent) continue;
    if (under.has(parent.id)) under.add(child);
    else if (!above.has(parent.id)) out.add(parent.id);
  }
  return out;
}
function collapseFromDepth(tree, depth) {
  const out = /* @__PURE__ */ new Set();
  const visit = (node, d) => {
    if (d >= depth && node.children.length > 0) out.add(node.id);
    for (const child of node.children) visit(child, d + 1);
  };
  visit(tree, 0);
  return out;
}

// src/mindmap/markdown.ts
import { createHash as createHash2 } from "node:crypto";

// node_modules/markdown-it/lib/common/utils.mjs
var utils_exports = {};
__export(utils_exports, {
  arrayReplaceAt: () => arrayReplaceAt,
  asciiTrim: () => asciiTrim,
  assign: () => assign2,
  escapeHtml: () => escapeHtml,
  escapeRE: () => escapeRE,
  fromCodePoint: () => fromCodePoint2,
  has: () => has,
  isMdAsciiPunct: () => isMdAsciiPunct,
  isPunctChar: () => isPunctChar,
  isPunctCharCode: () => isPunctCharCode,
  isSpace: () => isSpace,
  isString: () => isString,
  isValidEntityCode: () => isValidEntityCode,
  isWhiteSpace: () => isWhiteSpace,
  lib: () => lib,
  normalizeReference: () => normalizeReference,
  unescapeAll: () => unescapeAll,
  unescapeMd: () => unescapeMd
});

// node_modules/mdurl/index.mjs
var mdurl_exports = {};
__export(mdurl_exports, {
  decode: () => decode_default,
  encode: () => encode_default,
  format: () => format,
  parse: () => parse_default
});

// node_modules/mdurl/lib/decode.mjs
var decodeCache = {};
function getDecodeCache(exclude) {
  let cache = decodeCache[exclude];
  if (cache) {
    return cache;
  }
  cache = decodeCache[exclude] = [];
  for (let i = 0; i < 128; i++) {
    const ch = String.fromCharCode(i);
    cache.push(ch);
  }
  for (let i = 0; i < exclude.length; i++) {
    const ch = exclude.charCodeAt(i);
    cache[ch] = "%" + ("0" + ch.toString(16).toUpperCase()).slice(-2);
  }
  return cache;
}
function decode(string, exclude) {
  if (typeof exclude !== "string") {
    exclude = decode.defaultChars;
  }
  const cache = getDecodeCache(exclude);
  return string.replace(/(%[a-f0-9]{2})+/gi, function(seq) {
    let result = "";
    for (let i = 0, l3 = seq.length; i < l3; i += 3) {
      const b1 = parseInt(seq.slice(i + 1, i + 3), 16);
      if (b1 < 128) {
        result += cache[b1];
        continue;
      }
      if ((b1 & 224) === 192 && i + 3 < l3) {
        const b2 = parseInt(seq.slice(i + 4, i + 6), 16);
        if ((b2 & 192) === 128) {
          const chr = b1 << 6 & 1984 | b2 & 63;
          if (chr < 128) {
            result += "\uFFFD\uFFFD";
          } else {
            result += String.fromCharCode(chr);
          }
          i += 3;
          continue;
        }
      }
      if ((b1 & 240) === 224 && i + 6 < l3) {
        const b2 = parseInt(seq.slice(i + 4, i + 6), 16);
        const b3 = parseInt(seq.slice(i + 7, i + 9), 16);
        if ((b2 & 192) === 128 && (b3 & 192) === 128) {
          const chr = b1 << 12 & 61440 | b2 << 6 & 4032 | b3 & 63;
          if (chr < 2048 || chr >= 55296 && chr <= 57343) {
            result += "\uFFFD\uFFFD\uFFFD";
          } else {
            result += String.fromCharCode(chr);
          }
          i += 6;
          continue;
        }
      }
      if ((b1 & 248) === 240 && i + 9 < l3) {
        const b2 = parseInt(seq.slice(i + 4, i + 6), 16);
        const b3 = parseInt(seq.slice(i + 7, i + 9), 16);
        const b4 = parseInt(seq.slice(i + 10, i + 12), 16);
        if ((b2 & 192) === 128 && (b3 & 192) === 128 && (b4 & 192) === 128) {
          let chr = b1 << 18 & 1835008 | b2 << 12 & 258048 | b3 << 6 & 4032 | b4 & 63;
          if (chr < 65536 || chr > 1114111) {
            result += "\uFFFD\uFFFD\uFFFD\uFFFD";
          } else {
            chr -= 65536;
            result += String.fromCharCode(55296 + (chr >> 10), 56320 + (chr & 1023));
          }
          i += 9;
          continue;
        }
      }
      result += "\uFFFD";
    }
    return result;
  });
}
decode.defaultChars = ";/?:@&=+$,#";
decode.componentChars = "";
var decode_default = decode;

// node_modules/mdurl/lib/encode.mjs
var encodeCache = {};
function getEncodeCache(exclude) {
  let cache = encodeCache[exclude];
  if (cache) {
    return cache;
  }
  cache = encodeCache[exclude] = [];
  for (let i = 0; i < 128; i++) {
    const ch = String.fromCharCode(i);
    if (/^[0-9a-z]$/i.test(ch)) {
      cache.push(ch);
    } else {
      cache.push("%" + ("0" + i.toString(16).toUpperCase()).slice(-2));
    }
  }
  for (let i = 0; i < exclude.length; i++) {
    cache[exclude.charCodeAt(i)] = exclude[i];
  }
  return cache;
}
function encode(string, exclude, keepEscaped) {
  if (typeof exclude !== "string") {
    keepEscaped = exclude;
    exclude = encode.defaultChars;
  }
  if (typeof keepEscaped === "undefined") {
    keepEscaped = true;
  }
  const cache = getEncodeCache(exclude);
  let result = "";
  for (let i = 0, l3 = string.length; i < l3; i++) {
    const code2 = string.charCodeAt(i);
    if (keepEscaped && code2 === 37 && i + 2 < l3) {
      if (/^[0-9a-f]{2}$/i.test(string.slice(i + 1, i + 3))) {
        result += string.slice(i, i + 3);
        i += 2;
        continue;
      }
    }
    if (code2 < 128) {
      result += cache[code2];
      continue;
    }
    if (code2 >= 55296 && code2 <= 57343) {
      if (code2 >= 55296 && code2 <= 56319 && i + 1 < l3) {
        const nextCode = string.charCodeAt(i + 1);
        if (nextCode >= 56320 && nextCode <= 57343) {
          result += encodeURIComponent(string[i] + string[i + 1]);
          i++;
          continue;
        }
      }
      result += "%EF%BF%BD";
      continue;
    }
    result += encodeURIComponent(string[i]);
  }
  return result;
}
encode.defaultChars = ";/?:@&=+$,-_.!~*'()#";
encode.componentChars = "-_.!~*'()";
var encode_default = encode;

// node_modules/mdurl/lib/format.mjs
function format(url) {
  let result = "";
  result += url.protocol || "";
  result += url.slashes ? "//" : "";
  result += url.auth ? url.auth + "@" : "";
  if (url.hostname && url.hostname.indexOf(":") !== -1) {
    result += "[" + url.hostname + "]";
  } else {
    result += url.hostname || "";
  }
  result += url.port ? ":" + url.port : "";
  result += url.pathname || "";
  result += url.search || "";
  result += url.hash || "";
  return result;
}

// node_modules/mdurl/lib/parse.mjs
function Url() {
  this.protocol = null;
  this.slashes = null;
  this.auth = null;
  this.port = null;
  this.hostname = null;
  this.hash = null;
  this.search = null;
  this.pathname = null;
}
var protocolPattern = /^([a-z0-9.+-]+:)/i;
var portPattern = /:[0-9]*$/;
var simplePathPattern = /^(\/\/?(?!\/)[^\?\s]*)(\?[^\s]*)?$/;
var delims = ["<", ">", '"', "`", " ", "\r", "\n", "	"];
var unwise = ["{", "}", "|", "\\", "^", "`"].concat(delims);
var autoEscape = ["'"].concat(unwise);
var nonHostChars = ["%", "/", "?", ";", "#"].concat(autoEscape);
var hostEndingChars = ["/", "?", "#"];
var hostnameMaxLen = 255;
var hostnamePartPattern = /^[+a-z0-9A-Z_-]{0,63}$/;
var hostnamePartStart = /^([+a-z0-9A-Z_-]{0,63})(.*)$/;
var hostlessProtocol = {
  javascript: true,
  "javascript:": true
};
var slashedProtocol = {
  http: true,
  https: true,
  ftp: true,
  gopher: true,
  file: true,
  "http:": true,
  "https:": true,
  "ftp:": true,
  "gopher:": true,
  "file:": true
};
function urlParse(url, slashesDenoteHost) {
  if (url && url instanceof Url) return url;
  const u = new Url();
  u.parse(url, slashesDenoteHost);
  return u;
}
Url.prototype.parse = function(url, slashesDenoteHost) {
  let lowerProto, hec, slashes;
  let rest = url;
  rest = rest.trim();
  if (!slashesDenoteHost && url.split("#").length === 1) {
    const simplePath = simplePathPattern.exec(rest);
    if (simplePath) {
      this.pathname = simplePath[1];
      if (simplePath[2]) {
        this.search = simplePath[2];
      }
      return this;
    }
  }
  let proto = protocolPattern.exec(rest);
  if (proto) {
    proto = proto[0];
    lowerProto = proto.toLowerCase();
    this.protocol = proto;
    rest = rest.substr(proto.length);
  }
  if (slashesDenoteHost || proto || rest.match(/^\/\/[^@\/]+@[^@\/]+/)) {
    slashes = rest.substr(0, 2) === "//";
    if (slashes && !(proto && hostlessProtocol[proto])) {
      rest = rest.substr(2);
      this.slashes = true;
    }
  }
  if (!hostlessProtocol[proto] && (slashes || proto && !slashedProtocol[proto])) {
    let hostEnd = -1;
    for (let i = 0; i < hostEndingChars.length; i++) {
      hec = rest.indexOf(hostEndingChars[i]);
      if (hec !== -1 && (hostEnd === -1 || hec < hostEnd)) {
        hostEnd = hec;
      }
    }
    let auth, atSign;
    if (hostEnd === -1) {
      atSign = rest.lastIndexOf("@");
    } else {
      atSign = rest.lastIndexOf("@", hostEnd);
    }
    if (atSign !== -1) {
      auth = rest.slice(0, atSign);
      rest = rest.slice(atSign + 1);
      this.auth = auth;
    }
    hostEnd = -1;
    for (let i = 0; i < nonHostChars.length; i++) {
      hec = rest.indexOf(nonHostChars[i]);
      if (hec !== -1 && (hostEnd === -1 || hec < hostEnd)) {
        hostEnd = hec;
      }
    }
    if (hostEnd === -1) {
      hostEnd = rest.length;
    }
    if (rest[hostEnd - 1] === ":") {
      hostEnd--;
    }
    const host = rest.slice(0, hostEnd);
    rest = rest.slice(hostEnd);
    this.parseHost(host);
    this.hostname = this.hostname || "";
    const ipv6Hostname = this.hostname[0] === "[" && this.hostname[this.hostname.length - 1] === "]";
    if (!ipv6Hostname) {
      const hostparts = this.hostname.split(/\./);
      for (let i = 0, l3 = hostparts.length; i < l3; i++) {
        const part = hostparts[i];
        if (!part) {
          continue;
        }
        if (!part.match(hostnamePartPattern)) {
          let newpart = "";
          for (let j2 = 0, k2 = part.length; j2 < k2; j2++) {
            if (part.charCodeAt(j2) > 127) {
              newpart += "x";
            } else {
              newpart += part[j2];
            }
          }
          if (!newpart.match(hostnamePartPattern)) {
            const validParts = hostparts.slice(0, i);
            const notHost = hostparts.slice(i + 1);
            const bit = part.match(hostnamePartStart);
            if (bit) {
              validParts.push(bit[1]);
              notHost.unshift(bit[2]);
            }
            if (notHost.length) {
              rest = notHost.join(".") + rest;
            }
            this.hostname = validParts.join(".");
            break;
          }
        }
      }
    }
    if (this.hostname.length > hostnameMaxLen) {
      this.hostname = "";
    }
    if (ipv6Hostname) {
      this.hostname = this.hostname.substr(1, this.hostname.length - 2);
    }
  }
  const hash = rest.indexOf("#");
  if (hash !== -1) {
    this.hash = rest.substr(hash);
    rest = rest.slice(0, hash);
  }
  const qm = rest.indexOf("?");
  if (qm !== -1) {
    this.search = rest.substr(qm);
    rest = rest.slice(0, qm);
  }
  if (rest) {
    this.pathname = rest;
  }
  if (slashedProtocol[lowerProto] && this.hostname && !this.pathname) {
    this.pathname = "";
  }
  return this;
};
Url.prototype.parseHost = function(host) {
  let port = portPattern.exec(host);
  if (port) {
    port = port[0];
    if (port !== ":") {
      this.port = port.substr(1);
    }
    host = host.substr(0, host.length - port.length);
  }
  if (host) {
    this.hostname = host;
  }
};
var parse_default = urlParse;

// node_modules/uc.micro/index.mjs
var uc_exports = {};
__export(uc_exports, {
  Any: () => regex_default,
  Cc: () => regex_default2,
  Cf: () => regex_default3,
  P: () => regex_default4,
  S: () => regex_default5,
  Z: () => regex_default6
});

// node_modules/uc.micro/properties/Any/regex.mjs
var regex_default = /[\0-\uD7FF\uE000-\uFFFF]|[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/;

// node_modules/uc.micro/categories/Cc/regex.mjs
var regex_default2 = /[\0-\x1F\x7F-\x9F]/;

// node_modules/uc.micro/categories/Cf/regex.mjs
var regex_default3 = /[\xAD\u0600-\u0605\u061C\u06DD\u070F\u0890\u0891\u08E2\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF\uFFF9-\uFFFB]|\uD804[\uDCBD\uDCCD]|\uD80D[\uDC30-\uDC3F]|\uD82F[\uDCA0-\uDCA3]|\uD834[\uDD73-\uDD7A]|\uDB40[\uDC01\uDC20-\uDC7F]/;

// node_modules/uc.micro/categories/P/regex.mjs
var regex_default4 = /[!-#%-\*,-\/:;\?@\[-\]_\{\}\xA1\xA7\xAB\xB6\xB7\xBB\xBF\u037E\u0387\u055A-\u055F\u0589\u058A\u05BE\u05C0\u05C3\u05C6\u05F3\u05F4\u0609\u060A\u060C\u060D\u061B\u061D-\u061F\u066A-\u066D\u06D4\u0700-\u070D\u07F7-\u07F9\u0830-\u083E\u085E\u0964\u0965\u0970\u09FD\u0A76\u0AF0\u0C77\u0C84\u0DF4\u0E4F\u0E5A\u0E5B\u0F04-\u0F12\u0F14\u0F3A-\u0F3D\u0F85\u0FD0-\u0FD4\u0FD9\u0FDA\u104A-\u104F\u10FB\u1360-\u1368\u1400\u166E\u169B\u169C\u16EB-\u16ED\u1735\u1736\u17D4-\u17D6\u17D8-\u17DA\u1800-\u180A\u1944\u1945\u1A1E\u1A1F\u1AA0-\u1AA6\u1AA8-\u1AAD\u1B5A-\u1B60\u1B7D\u1B7E\u1BFC-\u1BFF\u1C3B-\u1C3F\u1C7E\u1C7F\u1CC0-\u1CC7\u1CD3\u2010-\u2027\u2030-\u2043\u2045-\u2051\u2053-\u205E\u207D\u207E\u208D\u208E\u2308-\u230B\u2329\u232A\u2768-\u2775\u27C5\u27C6\u27E6-\u27EF\u2983-\u2998\u29D8-\u29DB\u29FC\u29FD\u2CF9-\u2CFC\u2CFE\u2CFF\u2D70\u2E00-\u2E2E\u2E30-\u2E4F\u2E52-\u2E5D\u3001-\u3003\u3008-\u3011\u3014-\u301F\u3030\u303D\u30A0\u30FB\uA4FE\uA4FF\uA60D-\uA60F\uA673\uA67E\uA6F2-\uA6F7\uA874-\uA877\uA8CE\uA8CF\uA8F8-\uA8FA\uA8FC\uA92E\uA92F\uA95F\uA9C1-\uA9CD\uA9DE\uA9DF\uAA5C-\uAA5F\uAADE\uAADF\uAAF0\uAAF1\uABEB\uFD3E\uFD3F\uFE10-\uFE19\uFE30-\uFE52\uFE54-\uFE61\uFE63\uFE68\uFE6A\uFE6B\uFF01-\uFF03\uFF05-\uFF0A\uFF0C-\uFF0F\uFF1A\uFF1B\uFF1F\uFF20\uFF3B-\uFF3D\uFF3F\uFF5B\uFF5D\uFF5F-\uFF65]|\uD800[\uDD00-\uDD02\uDF9F\uDFD0]|\uD801\uDD6F|\uD802[\uDC57\uDD1F\uDD3F\uDE50-\uDE58\uDE7F\uDEF0-\uDEF6\uDF39-\uDF3F\uDF99-\uDF9C]|\uD803[\uDEAD\uDF55-\uDF59\uDF86-\uDF89]|\uD804[\uDC47-\uDC4D\uDCBB\uDCBC\uDCBE-\uDCC1\uDD40-\uDD43\uDD74\uDD75\uDDC5-\uDDC8\uDDCD\uDDDB\uDDDD-\uDDDF\uDE38-\uDE3D\uDEA9]|\uD805[\uDC4B-\uDC4F\uDC5A\uDC5B\uDC5D\uDCC6\uDDC1-\uDDD7\uDE41-\uDE43\uDE60-\uDE6C\uDEB9\uDF3C-\uDF3E]|\uD806[\uDC3B\uDD44-\uDD46\uDDE2\uDE3F-\uDE46\uDE9A-\uDE9C\uDE9E-\uDEA2\uDF00-\uDF09]|\uD807[\uDC41-\uDC45\uDC70\uDC71\uDEF7\uDEF8\uDF43-\uDF4F\uDFFF]|\uD809[\uDC70-\uDC74]|\uD80B[\uDFF1\uDFF2]|\uD81A[\uDE6E\uDE6F\uDEF5\uDF37-\uDF3B\uDF44]|\uD81B[\uDE97-\uDE9A\uDFE2]|\uD82F\uDC9F|\uD836[\uDE87-\uDE8B]|\uD83A[\uDD5E\uDD5F]/;

// node_modules/uc.micro/categories/S/regex.mjs
var regex_default5 = /[\$\+<->\^`\|~\xA2-\xA6\xA8\xA9\xAC\xAE-\xB1\xB4\xB8\xD7\xF7\u02C2-\u02C5\u02D2-\u02DF\u02E5-\u02EB\u02ED\u02EF-\u02FF\u0375\u0384\u0385\u03F6\u0482\u058D-\u058F\u0606-\u0608\u060B\u060E\u060F\u06DE\u06E9\u06FD\u06FE\u07F6\u07FE\u07FF\u0888\u09F2\u09F3\u09FA\u09FB\u0AF1\u0B70\u0BF3-\u0BFA\u0C7F\u0D4F\u0D79\u0E3F\u0F01-\u0F03\u0F13\u0F15-\u0F17\u0F1A-\u0F1F\u0F34\u0F36\u0F38\u0FBE-\u0FC5\u0FC7-\u0FCC\u0FCE\u0FCF\u0FD5-\u0FD8\u109E\u109F\u1390-\u1399\u166D\u17DB\u1940\u19DE-\u19FF\u1B61-\u1B6A\u1B74-\u1B7C\u1FBD\u1FBF-\u1FC1\u1FCD-\u1FCF\u1FDD-\u1FDF\u1FED-\u1FEF\u1FFD\u1FFE\u2044\u2052\u207A-\u207C\u208A-\u208C\u20A0-\u20C0\u2100\u2101\u2103-\u2106\u2108\u2109\u2114\u2116-\u2118\u211E-\u2123\u2125\u2127\u2129\u212E\u213A\u213B\u2140-\u2144\u214A-\u214D\u214F\u218A\u218B\u2190-\u2307\u230C-\u2328\u232B-\u2426\u2440-\u244A\u249C-\u24E9\u2500-\u2767\u2794-\u27C4\u27C7-\u27E5\u27F0-\u2982\u2999-\u29D7\u29DC-\u29FB\u29FE-\u2B73\u2B76-\u2B95\u2B97-\u2BFF\u2CE5-\u2CEA\u2E50\u2E51\u2E80-\u2E99\u2E9B-\u2EF3\u2F00-\u2FD5\u2FF0-\u2FFF\u3004\u3012\u3013\u3020\u3036\u3037\u303E\u303F\u309B\u309C\u3190\u3191\u3196-\u319F\u31C0-\u31E3\u31EF\u3200-\u321E\u322A-\u3247\u3250\u3260-\u327F\u328A-\u32B0\u32C0-\u33FF\u4DC0-\u4DFF\uA490-\uA4C6\uA700-\uA716\uA720\uA721\uA789\uA78A\uA828-\uA82B\uA836-\uA839\uAA77-\uAA79\uAB5B\uAB6A\uAB6B\uFB29\uFBB2-\uFBC2\uFD40-\uFD4F\uFDCF\uFDFC-\uFDFF\uFE62\uFE64-\uFE66\uFE69\uFF04\uFF0B\uFF1C-\uFF1E\uFF3E\uFF40\uFF5C\uFF5E\uFFE0-\uFFE6\uFFE8-\uFFEE\uFFFC\uFFFD]|\uD800[\uDD37-\uDD3F\uDD79-\uDD89\uDD8C-\uDD8E\uDD90-\uDD9C\uDDA0\uDDD0-\uDDFC]|\uD802[\uDC77\uDC78\uDEC8]|\uD805\uDF3F|\uD807[\uDFD5-\uDFF1]|\uD81A[\uDF3C-\uDF3F\uDF45]|\uD82F\uDC9C|\uD833[\uDF50-\uDFC3]|\uD834[\uDC00-\uDCF5\uDD00-\uDD26\uDD29-\uDD64\uDD6A-\uDD6C\uDD83\uDD84\uDD8C-\uDDA9\uDDAE-\uDDEA\uDE00-\uDE41\uDE45\uDF00-\uDF56]|\uD835[\uDEC1\uDEDB\uDEFB\uDF15\uDF35\uDF4F\uDF6F\uDF89\uDFA9\uDFC3]|\uD836[\uDC00-\uDDFF\uDE37-\uDE3A\uDE6D-\uDE74\uDE76-\uDE83\uDE85\uDE86]|\uD838[\uDD4F\uDEFF]|\uD83B[\uDCAC\uDCB0\uDD2E\uDEF0\uDEF1]|\uD83C[\uDC00-\uDC2B\uDC30-\uDC93\uDCA0-\uDCAE\uDCB1-\uDCBF\uDCC1-\uDCCF\uDCD1-\uDCF5\uDD0D-\uDDAD\uDDE6-\uDE02\uDE10-\uDE3B\uDE40-\uDE48\uDE50\uDE51\uDE60-\uDE65\uDF00-\uDFFF]|\uD83D[\uDC00-\uDED7\uDEDC-\uDEEC\uDEF0-\uDEFC\uDF00-\uDF76\uDF7B-\uDFD9\uDFE0-\uDFEB\uDFF0]|\uD83E[\uDC00-\uDC0B\uDC10-\uDC47\uDC50-\uDC59\uDC60-\uDC87\uDC90-\uDCAD\uDCB0\uDCB1\uDD00-\uDE53\uDE60-\uDE6D\uDE70-\uDE7C\uDE80-\uDE88\uDE90-\uDEBD\uDEBF-\uDEC5\uDECE-\uDEDB\uDEE0-\uDEE8\uDEF0-\uDEF8\uDF00-\uDF92\uDF94-\uDFCA]/;

// node_modules/uc.micro/categories/Z/regex.mjs
var regex_default6 = /[ \xA0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/;

// node_modules/entities/lib/esm/generated/decode-data-html.js
var decode_data_html_default = new Uint16Array(
  // prettier-ignore
  '\u1D41<\xD5\u0131\u028A\u049D\u057B\u05D0\u0675\u06DE\u07A2\u07D6\u080F\u0A4A\u0A91\u0DA1\u0E6D\u0F09\u0F26\u10CA\u1228\u12E1\u1415\u149D\u14C3\u14DF\u1525\0\0\0\0\0\0\u156B\u16CD\u198D\u1C12\u1DDD\u1F7E\u2060\u21B0\u228D\u23C0\u23FB\u2442\u2824\u2912\u2D08\u2E48\u2FCE\u3016\u32BA\u3639\u37AC\u38FE\u3A28\u3A71\u3AE0\u3B2E\u0800EMabcfglmnoprstu\\bfms\x7F\x84\x8B\x90\x95\x98\xA6\xB3\xB9\xC8\xCFlig\u803B\xC6\u40C6P\u803B&\u4026cute\u803B\xC1\u40C1reve;\u4102\u0100iyx}rc\u803B\xC2\u40C2;\u4410r;\uC000\u{1D504}rave\u803B\xC0\u40C0pha;\u4391acr;\u4100d;\u6A53\u0100gp\x9D\xA1on;\u4104f;\uC000\u{1D538}plyFunction;\u6061ing\u803B\xC5\u40C5\u0100cs\xBE\xC3r;\uC000\u{1D49C}ign;\u6254ilde\u803B\xC3\u40C3ml\u803B\xC4\u40C4\u0400aceforsu\xE5\xFB\xFE\u0117\u011C\u0122\u0127\u012A\u0100cr\xEA\xF2kslash;\u6216\u0176\xF6\xF8;\u6AE7ed;\u6306y;\u4411\u0180crt\u0105\u010B\u0114ause;\u6235noullis;\u612Ca;\u4392r;\uC000\u{1D505}pf;\uC000\u{1D539}eve;\u42D8c\xF2\u0113mpeq;\u624E\u0700HOacdefhilorsu\u014D\u0151\u0156\u0180\u019E\u01A2\u01B5\u01B7\u01BA\u01DC\u0215\u0273\u0278\u027Ecy;\u4427PY\u803B\xA9\u40A9\u0180cpy\u015D\u0162\u017Aute;\u4106\u0100;i\u0167\u0168\u62D2talDifferentialD;\u6145leys;\u612D\u0200aeio\u0189\u018E\u0194\u0198ron;\u410Cdil\u803B\xC7\u40C7rc;\u4108nint;\u6230ot;\u410A\u0100dn\u01A7\u01ADilla;\u40B8terDot;\u40B7\xF2\u017Fi;\u43A7rcle\u0200DMPT\u01C7\u01CB\u01D1\u01D6ot;\u6299inus;\u6296lus;\u6295imes;\u6297o\u0100cs\u01E2\u01F8kwiseContourIntegral;\u6232eCurly\u0100DQ\u0203\u020FoubleQuote;\u601Duote;\u6019\u0200lnpu\u021E\u0228\u0247\u0255on\u0100;e\u0225\u0226\u6237;\u6A74\u0180git\u022F\u0236\u023Aruent;\u6261nt;\u622FourIntegral;\u622E\u0100fr\u024C\u024E;\u6102oduct;\u6210nterClockwiseContourIntegral;\u6233oss;\u6A2Fcr;\uC000\u{1D49E}p\u0100;C\u0284\u0285\u62D3ap;\u624D\u0580DJSZacefios\u02A0\u02AC\u02B0\u02B4\u02B8\u02CB\u02D7\u02E1\u02E6\u0333\u048D\u0100;o\u0179\u02A5trahd;\u6911cy;\u4402cy;\u4405cy;\u440F\u0180grs\u02BF\u02C4\u02C7ger;\u6021r;\u61A1hv;\u6AE4\u0100ay\u02D0\u02D5ron;\u410E;\u4414l\u0100;t\u02DD\u02DE\u6207a;\u4394r;\uC000\u{1D507}\u0100af\u02EB\u0327\u0100cm\u02F0\u0322ritical\u0200ADGT\u0300\u0306\u0316\u031Ccute;\u40B4o\u0174\u030B\u030D;\u42D9bleAcute;\u42DDrave;\u4060ilde;\u42DCond;\u62C4ferentialD;\u6146\u0470\u033D\0\0\0\u0342\u0354\0\u0405f;\uC000\u{1D53B}\u0180;DE\u0348\u0349\u034D\u40A8ot;\u60DCqual;\u6250ble\u0300CDLRUV\u0363\u0372\u0382\u03CF\u03E2\u03F8ontourIntegra\xEC\u0239o\u0274\u0379\0\0\u037B\xBB\u0349nArrow;\u61D3\u0100eo\u0387\u03A4ft\u0180ART\u0390\u0396\u03A1rrow;\u61D0ightArrow;\u61D4e\xE5\u02CAng\u0100LR\u03AB\u03C4eft\u0100AR\u03B3\u03B9rrow;\u67F8ightArrow;\u67FAightArrow;\u67F9ight\u0100AT\u03D8\u03DErrow;\u61D2ee;\u62A8p\u0241\u03E9\0\0\u03EFrrow;\u61D1ownArrow;\u61D5erticalBar;\u6225n\u0300ABLRTa\u0412\u042A\u0430\u045E\u047F\u037Crrow\u0180;BU\u041D\u041E\u0422\u6193ar;\u6913pArrow;\u61F5reve;\u4311eft\u02D2\u043A\0\u0446\0\u0450ightVector;\u6950eeVector;\u695Eector\u0100;B\u0459\u045A\u61BDar;\u6956ight\u01D4\u0467\0\u0471eeVector;\u695Fector\u0100;B\u047A\u047B\u61C1ar;\u6957ee\u0100;A\u0486\u0487\u62A4rrow;\u61A7\u0100ct\u0492\u0497r;\uC000\u{1D49F}rok;\u4110\u0800NTacdfglmopqstux\u04BD\u04C0\u04C4\u04CB\u04DE\u04E2\u04E7\u04EE\u04F5\u0521\u052F\u0536\u0552\u055D\u0560\u0565G;\u414AH\u803B\xD0\u40D0cute\u803B\xC9\u40C9\u0180aiy\u04D2\u04D7\u04DCron;\u411Arc\u803B\xCA\u40CA;\u442Dot;\u4116r;\uC000\u{1D508}rave\u803B\xC8\u40C8ement;\u6208\u0100ap\u04FA\u04FEcr;\u4112ty\u0253\u0506\0\0\u0512mallSquare;\u65FBerySmallSquare;\u65AB\u0100gp\u0526\u052Aon;\u4118f;\uC000\u{1D53C}silon;\u4395u\u0100ai\u053C\u0549l\u0100;T\u0542\u0543\u6A75ilde;\u6242librium;\u61CC\u0100ci\u0557\u055Ar;\u6130m;\u6A73a;\u4397ml\u803B\xCB\u40CB\u0100ip\u056A\u056Fsts;\u6203onentialE;\u6147\u0280cfios\u0585\u0588\u058D\u05B2\u05CCy;\u4424r;\uC000\u{1D509}lled\u0253\u0597\0\0\u05A3mallSquare;\u65FCerySmallSquare;\u65AA\u0370\u05BA\0\u05BF\0\0\u05C4f;\uC000\u{1D53D}All;\u6200riertrf;\u6131c\xF2\u05CB\u0600JTabcdfgorst\u05E8\u05EC\u05EF\u05FA\u0600\u0612\u0616\u061B\u061D\u0623\u066C\u0672cy;\u4403\u803B>\u403Emma\u0100;d\u05F7\u05F8\u4393;\u43DCreve;\u411E\u0180eiy\u0607\u060C\u0610dil;\u4122rc;\u411C;\u4413ot;\u4120r;\uC000\u{1D50A};\u62D9pf;\uC000\u{1D53E}eater\u0300EFGLST\u0635\u0644\u064E\u0656\u065B\u0666qual\u0100;L\u063E\u063F\u6265ess;\u62DBullEqual;\u6267reater;\u6AA2ess;\u6277lantEqual;\u6A7Eilde;\u6273cr;\uC000\u{1D4A2};\u626B\u0400Aacfiosu\u0685\u068B\u0696\u069B\u069E\u06AA\u06BE\u06CARDcy;\u442A\u0100ct\u0690\u0694ek;\u42C7;\u405Eirc;\u4124r;\u610ClbertSpace;\u610B\u01F0\u06AF\0\u06B2f;\u610DizontalLine;\u6500\u0100ct\u06C3\u06C5\xF2\u06A9rok;\u4126mp\u0144\u06D0\u06D8ownHum\xF0\u012Fqual;\u624F\u0700EJOacdfgmnostu\u06FA\u06FE\u0703\u0707\u070E\u071A\u071E\u0721\u0728\u0744\u0778\u078B\u078F\u0795cy;\u4415lig;\u4132cy;\u4401cute\u803B\xCD\u40CD\u0100iy\u0713\u0718rc\u803B\xCE\u40CE;\u4418ot;\u4130r;\u6111rave\u803B\xCC\u40CC\u0180;ap\u0720\u072F\u073F\u0100cg\u0734\u0737r;\u412AinaryI;\u6148lie\xF3\u03DD\u01F4\u0749\0\u0762\u0100;e\u074D\u074E\u622C\u0100gr\u0753\u0758ral;\u622Bsection;\u62C2isible\u0100CT\u076C\u0772omma;\u6063imes;\u6062\u0180gpt\u077F\u0783\u0788on;\u412Ef;\uC000\u{1D540}a;\u4399cr;\u6110ilde;\u4128\u01EB\u079A\0\u079Ecy;\u4406l\u803B\xCF\u40CF\u0280cfosu\u07AC\u07B7\u07BC\u07C2\u07D0\u0100iy\u07B1\u07B5rc;\u4134;\u4419r;\uC000\u{1D50D}pf;\uC000\u{1D541}\u01E3\u07C7\0\u07CCr;\uC000\u{1D4A5}rcy;\u4408kcy;\u4404\u0380HJacfos\u07E4\u07E8\u07EC\u07F1\u07FD\u0802\u0808cy;\u4425cy;\u440Cppa;\u439A\u0100ey\u07F6\u07FBdil;\u4136;\u441Ar;\uC000\u{1D50E}pf;\uC000\u{1D542}cr;\uC000\u{1D4A6}\u0580JTaceflmost\u0825\u0829\u082C\u0850\u0863\u09B3\u09B8\u09C7\u09CD\u0A37\u0A47cy;\u4409\u803B<\u403C\u0280cmnpr\u0837\u083C\u0841\u0844\u084Dute;\u4139bda;\u439Bg;\u67EAlacetrf;\u6112r;\u619E\u0180aey\u0857\u085C\u0861ron;\u413Ddil;\u413B;\u441B\u0100fs\u0868\u0970t\u0500ACDFRTUVar\u087E\u08A9\u08B1\u08E0\u08E6\u08FC\u092F\u095B\u0390\u096A\u0100nr\u0883\u088FgleBracket;\u67E8row\u0180;BR\u0899\u089A\u089E\u6190ar;\u61E4ightArrow;\u61C6eiling;\u6308o\u01F5\u08B7\0\u08C3bleBracket;\u67E6n\u01D4\u08C8\0\u08D2eeVector;\u6961ector\u0100;B\u08DB\u08DC\u61C3ar;\u6959loor;\u630Aight\u0100AV\u08EF\u08F5rrow;\u6194ector;\u694E\u0100er\u0901\u0917e\u0180;AV\u0909\u090A\u0910\u62A3rrow;\u61A4ector;\u695Aiangle\u0180;BE\u0924\u0925\u0929\u62B2ar;\u69CFqual;\u62B4p\u0180DTV\u0937\u0942\u094CownVector;\u6951eeVector;\u6960ector\u0100;B\u0956\u0957\u61BFar;\u6958ector\u0100;B\u0965\u0966\u61BCar;\u6952ight\xE1\u039Cs\u0300EFGLST\u097E\u098B\u0995\u099D\u09A2\u09ADqualGreater;\u62DAullEqual;\u6266reater;\u6276ess;\u6AA1lantEqual;\u6A7Dilde;\u6272r;\uC000\u{1D50F}\u0100;e\u09BD\u09BE\u62D8ftarrow;\u61DAidot;\u413F\u0180npw\u09D4\u0A16\u0A1Bg\u0200LRlr\u09DE\u09F7\u0A02\u0A10eft\u0100AR\u09E6\u09ECrrow;\u67F5ightArrow;\u67F7ightArrow;\u67F6eft\u0100ar\u03B3\u0A0Aight\xE1\u03BFight\xE1\u03CAf;\uC000\u{1D543}er\u0100LR\u0A22\u0A2CeftArrow;\u6199ightArrow;\u6198\u0180cht\u0A3E\u0A40\u0A42\xF2\u084C;\u61B0rok;\u4141;\u626A\u0400acefiosu\u0A5A\u0A5D\u0A60\u0A77\u0A7C\u0A85\u0A8B\u0A8Ep;\u6905y;\u441C\u0100dl\u0A65\u0A6FiumSpace;\u605Flintrf;\u6133r;\uC000\u{1D510}nusPlus;\u6213pf;\uC000\u{1D544}c\xF2\u0A76;\u439C\u0480Jacefostu\u0AA3\u0AA7\u0AAD\u0AC0\u0B14\u0B19\u0D91\u0D97\u0D9Ecy;\u440Acute;\u4143\u0180aey\u0AB4\u0AB9\u0ABEron;\u4147dil;\u4145;\u441D\u0180gsw\u0AC7\u0AF0\u0B0Eative\u0180MTV\u0AD3\u0ADF\u0AE8ediumSpace;\u600Bhi\u0100cn\u0AE6\u0AD8\xEB\u0AD9eryThi\xEE\u0AD9ted\u0100GL\u0AF8\u0B06reaterGreate\xF2\u0673essLes\xF3\u0A48Line;\u400Ar;\uC000\u{1D511}\u0200Bnpt\u0B22\u0B28\u0B37\u0B3Areak;\u6060BreakingSpace;\u40A0f;\u6115\u0680;CDEGHLNPRSTV\u0B55\u0B56\u0B6A\u0B7C\u0BA1\u0BEB\u0C04\u0C5E\u0C84\u0CA6\u0CD8\u0D61\u0D85\u6AEC\u0100ou\u0B5B\u0B64ngruent;\u6262pCap;\u626DoubleVerticalBar;\u6226\u0180lqx\u0B83\u0B8A\u0B9Bement;\u6209ual\u0100;T\u0B92\u0B93\u6260ilde;\uC000\u2242\u0338ists;\u6204reater\u0380;EFGLST\u0BB6\u0BB7\u0BBD\u0BC9\u0BD3\u0BD8\u0BE5\u626Fqual;\u6271ullEqual;\uC000\u2267\u0338reater;\uC000\u226B\u0338ess;\u6279lantEqual;\uC000\u2A7E\u0338ilde;\u6275ump\u0144\u0BF2\u0BFDownHump;\uC000\u224E\u0338qual;\uC000\u224F\u0338e\u0100fs\u0C0A\u0C27tTriangle\u0180;BE\u0C1A\u0C1B\u0C21\u62EAar;\uC000\u29CF\u0338qual;\u62ECs\u0300;EGLST\u0C35\u0C36\u0C3C\u0C44\u0C4B\u0C58\u626Equal;\u6270reater;\u6278ess;\uC000\u226A\u0338lantEqual;\uC000\u2A7D\u0338ilde;\u6274ested\u0100GL\u0C68\u0C79reaterGreater;\uC000\u2AA2\u0338essLess;\uC000\u2AA1\u0338recedes\u0180;ES\u0C92\u0C93\u0C9B\u6280qual;\uC000\u2AAF\u0338lantEqual;\u62E0\u0100ei\u0CAB\u0CB9verseElement;\u620CghtTriangle\u0180;BE\u0CCB\u0CCC\u0CD2\u62EBar;\uC000\u29D0\u0338qual;\u62ED\u0100qu\u0CDD\u0D0CuareSu\u0100bp\u0CE8\u0CF9set\u0100;E\u0CF0\u0CF3\uC000\u228F\u0338qual;\u62E2erset\u0100;E\u0D03\u0D06\uC000\u2290\u0338qual;\u62E3\u0180bcp\u0D13\u0D24\u0D4Eset\u0100;E\u0D1B\u0D1E\uC000\u2282\u20D2qual;\u6288ceeds\u0200;EST\u0D32\u0D33\u0D3B\u0D46\u6281qual;\uC000\u2AB0\u0338lantEqual;\u62E1ilde;\uC000\u227F\u0338erset\u0100;E\u0D58\u0D5B\uC000\u2283\u20D2qual;\u6289ilde\u0200;EFT\u0D6E\u0D6F\u0D75\u0D7F\u6241qual;\u6244ullEqual;\u6247ilde;\u6249erticalBar;\u6224cr;\uC000\u{1D4A9}ilde\u803B\xD1\u40D1;\u439D\u0700Eacdfgmoprstuv\u0DBD\u0DC2\u0DC9\u0DD5\u0DDB\u0DE0\u0DE7\u0DFC\u0E02\u0E20\u0E22\u0E32\u0E3F\u0E44lig;\u4152cute\u803B\xD3\u40D3\u0100iy\u0DCE\u0DD3rc\u803B\xD4\u40D4;\u441Eblac;\u4150r;\uC000\u{1D512}rave\u803B\xD2\u40D2\u0180aei\u0DEE\u0DF2\u0DF6cr;\u414Cga;\u43A9cron;\u439Fpf;\uC000\u{1D546}enCurly\u0100DQ\u0E0E\u0E1AoubleQuote;\u601Cuote;\u6018;\u6A54\u0100cl\u0E27\u0E2Cr;\uC000\u{1D4AA}ash\u803B\xD8\u40D8i\u016C\u0E37\u0E3Cde\u803B\xD5\u40D5es;\u6A37ml\u803B\xD6\u40D6er\u0100BP\u0E4B\u0E60\u0100ar\u0E50\u0E53r;\u603Eac\u0100ek\u0E5A\u0E5C;\u63DEet;\u63B4arenthesis;\u63DC\u0480acfhilors\u0E7F\u0E87\u0E8A\u0E8F\u0E92\u0E94\u0E9D\u0EB0\u0EFCrtialD;\u6202y;\u441Fr;\uC000\u{1D513}i;\u43A6;\u43A0usMinus;\u40B1\u0100ip\u0EA2\u0EADncareplan\xE5\u069Df;\u6119\u0200;eio\u0EB9\u0EBA\u0EE0\u0EE4\u6ABBcedes\u0200;EST\u0EC8\u0EC9\u0ECF\u0EDA\u627Aqual;\u6AAFlantEqual;\u627Cilde;\u627Eme;\u6033\u0100dp\u0EE9\u0EEEuct;\u620Fortion\u0100;a\u0225\u0EF9l;\u621D\u0100ci\u0F01\u0F06r;\uC000\u{1D4AB};\u43A8\u0200Ufos\u0F11\u0F16\u0F1B\u0F1FOT\u803B"\u4022r;\uC000\u{1D514}pf;\u611Acr;\uC000\u{1D4AC}\u0600BEacefhiorsu\u0F3E\u0F43\u0F47\u0F60\u0F73\u0FA7\u0FAA\u0FAD\u1096\u10A9\u10B4\u10BEarr;\u6910G\u803B\xAE\u40AE\u0180cnr\u0F4E\u0F53\u0F56ute;\u4154g;\u67EBr\u0100;t\u0F5C\u0F5D\u61A0l;\u6916\u0180aey\u0F67\u0F6C\u0F71ron;\u4158dil;\u4156;\u4420\u0100;v\u0F78\u0F79\u611Cerse\u0100EU\u0F82\u0F99\u0100lq\u0F87\u0F8Eement;\u620Builibrium;\u61CBpEquilibrium;\u696Fr\xBB\u0F79o;\u43A1ght\u0400ACDFTUVa\u0FC1\u0FEB\u0FF3\u1022\u1028\u105B\u1087\u03D8\u0100nr\u0FC6\u0FD2gleBracket;\u67E9row\u0180;BL\u0FDC\u0FDD\u0FE1\u6192ar;\u61E5eftArrow;\u61C4eiling;\u6309o\u01F5\u0FF9\0\u1005bleBracket;\u67E7n\u01D4\u100A\0\u1014eeVector;\u695Dector\u0100;B\u101D\u101E\u61C2ar;\u6955loor;\u630B\u0100er\u102D\u1043e\u0180;AV\u1035\u1036\u103C\u62A2rrow;\u61A6ector;\u695Biangle\u0180;BE\u1050\u1051\u1055\u62B3ar;\u69D0qual;\u62B5p\u0180DTV\u1063\u106E\u1078ownVector;\u694FeeVector;\u695Cector\u0100;B\u1082\u1083\u61BEar;\u6954ector\u0100;B\u1091\u1092\u61C0ar;\u6953\u0100pu\u109B\u109Ef;\u611DndImplies;\u6970ightarrow;\u61DB\u0100ch\u10B9\u10BCr;\u611B;\u61B1leDelayed;\u69F4\u0680HOacfhimoqstu\u10E4\u10F1\u10F7\u10FD\u1119\u111E\u1151\u1156\u1161\u1167\u11B5\u11BB\u11BF\u0100Cc\u10E9\u10EEHcy;\u4429y;\u4428FTcy;\u442Ccute;\u415A\u0280;aeiy\u1108\u1109\u110E\u1113\u1117\u6ABCron;\u4160dil;\u415Erc;\u415C;\u4421r;\uC000\u{1D516}ort\u0200DLRU\u112A\u1134\u113E\u1149ownArrow\xBB\u041EeftArrow\xBB\u089AightArrow\xBB\u0FDDpArrow;\u6191gma;\u43A3allCircle;\u6218pf;\uC000\u{1D54A}\u0272\u116D\0\0\u1170t;\u621Aare\u0200;ISU\u117B\u117C\u1189\u11AF\u65A1ntersection;\u6293u\u0100bp\u118F\u119Eset\u0100;E\u1197\u1198\u628Fqual;\u6291erset\u0100;E\u11A8\u11A9\u6290qual;\u6292nion;\u6294cr;\uC000\u{1D4AE}ar;\u62C6\u0200bcmp\u11C8\u11DB\u1209\u120B\u0100;s\u11CD\u11CE\u62D0et\u0100;E\u11CD\u11D5qual;\u6286\u0100ch\u11E0\u1205eeds\u0200;EST\u11ED\u11EE\u11F4\u11FF\u627Bqual;\u6AB0lantEqual;\u627Dilde;\u627FTh\xE1\u0F8C;\u6211\u0180;es\u1212\u1213\u1223\u62D1rset\u0100;E\u121C\u121D\u6283qual;\u6287et\xBB\u1213\u0580HRSacfhiors\u123E\u1244\u1249\u1255\u125E\u1271\u1276\u129F\u12C2\u12C8\u12D1ORN\u803B\xDE\u40DEADE;\u6122\u0100Hc\u124E\u1252cy;\u440By;\u4426\u0100bu\u125A\u125C;\u4009;\u43A4\u0180aey\u1265\u126A\u126Fron;\u4164dil;\u4162;\u4422r;\uC000\u{1D517}\u0100ei\u127B\u1289\u01F2\u1280\0\u1287efore;\u6234a;\u4398\u0100cn\u128E\u1298kSpace;\uC000\u205F\u200ASpace;\u6009lde\u0200;EFT\u12AB\u12AC\u12B2\u12BC\u623Cqual;\u6243ullEqual;\u6245ilde;\u6248pf;\uC000\u{1D54B}ipleDot;\u60DB\u0100ct\u12D6\u12DBr;\uC000\u{1D4AF}rok;\u4166\u0AE1\u12F7\u130E\u131A\u1326\0\u132C\u1331\0\0\0\0\0\u1338\u133D\u1377\u1385\0\u13FF\u1404\u140A\u1410\u0100cr\u12FB\u1301ute\u803B\xDA\u40DAr\u0100;o\u1307\u1308\u619Fcir;\u6949r\u01E3\u1313\0\u1316y;\u440Eve;\u416C\u0100iy\u131E\u1323rc\u803B\xDB\u40DB;\u4423blac;\u4170r;\uC000\u{1D518}rave\u803B\xD9\u40D9acr;\u416A\u0100di\u1341\u1369er\u0100BP\u1348\u135D\u0100ar\u134D\u1350r;\u405Fac\u0100ek\u1357\u1359;\u63DFet;\u63B5arenthesis;\u63DDon\u0100;P\u1370\u1371\u62C3lus;\u628E\u0100gp\u137B\u137Fon;\u4172f;\uC000\u{1D54C}\u0400ADETadps\u1395\u13AE\u13B8\u13C4\u03E8\u13D2\u13D7\u13F3rrow\u0180;BD\u1150\u13A0\u13A4ar;\u6912ownArrow;\u61C5ownArrow;\u6195quilibrium;\u696Eee\u0100;A\u13CB\u13CC\u62A5rrow;\u61A5own\xE1\u03F3er\u0100LR\u13DE\u13E8eftArrow;\u6196ightArrow;\u6197i\u0100;l\u13F9\u13FA\u43D2on;\u43A5ing;\u416Ecr;\uC000\u{1D4B0}ilde;\u4168ml\u803B\xDC\u40DC\u0480Dbcdefosv\u1427\u142C\u1430\u1433\u143E\u1485\u148A\u1490\u1496ash;\u62ABar;\u6AEBy;\u4412ash\u0100;l\u143B\u143C\u62A9;\u6AE6\u0100er\u1443\u1445;\u62C1\u0180bty\u144C\u1450\u147Aar;\u6016\u0100;i\u144F\u1455cal\u0200BLST\u1461\u1465\u146A\u1474ar;\u6223ine;\u407Ceparator;\u6758ilde;\u6240ThinSpace;\u600Ar;\uC000\u{1D519}pf;\uC000\u{1D54D}cr;\uC000\u{1D4B1}dash;\u62AA\u0280cefos\u14A7\u14AC\u14B1\u14B6\u14BCirc;\u4174dge;\u62C0r;\uC000\u{1D51A}pf;\uC000\u{1D54E}cr;\uC000\u{1D4B2}\u0200fios\u14CB\u14D0\u14D2\u14D8r;\uC000\u{1D51B};\u439Epf;\uC000\u{1D54F}cr;\uC000\u{1D4B3}\u0480AIUacfosu\u14F1\u14F5\u14F9\u14FD\u1504\u150F\u1514\u151A\u1520cy;\u442Fcy;\u4407cy;\u442Ecute\u803B\xDD\u40DD\u0100iy\u1509\u150Drc;\u4176;\u442Br;\uC000\u{1D51C}pf;\uC000\u{1D550}cr;\uC000\u{1D4B4}ml;\u4178\u0400Hacdefos\u1535\u1539\u153F\u154B\u154F\u155D\u1560\u1564cy;\u4416cute;\u4179\u0100ay\u1544\u1549ron;\u417D;\u4417ot;\u417B\u01F2\u1554\0\u155BoWidt\xE8\u0AD9a;\u4396r;\u6128pf;\u6124cr;\uC000\u{1D4B5}\u0BE1\u1583\u158A\u1590\0\u15B0\u15B6\u15BF\0\0\0\0\u15C6\u15DB\u15EB\u165F\u166D\0\u1695\u169B\u16B2\u16B9\0\u16BEcute\u803B\xE1\u40E1reve;\u4103\u0300;Ediuy\u159C\u159D\u15A1\u15A3\u15A8\u15AD\u623E;\uC000\u223E\u0333;\u623Frc\u803B\xE2\u40E2te\u80BB\xB4\u0306;\u4430lig\u803B\xE6\u40E6\u0100;r\xB2\u15BA;\uC000\u{1D51E}rave\u803B\xE0\u40E0\u0100ep\u15CA\u15D6\u0100fp\u15CF\u15D4sym;\u6135\xE8\u15D3ha;\u43B1\u0100ap\u15DFc\u0100cl\u15E4\u15E7r;\u4101g;\u6A3F\u0264\u15F0\0\0\u160A\u0280;adsv\u15FA\u15FB\u15FF\u1601\u1607\u6227nd;\u6A55;\u6A5Clope;\u6A58;\u6A5A\u0380;elmrsz\u1618\u1619\u161B\u161E\u163F\u164F\u1659\u6220;\u69A4e\xBB\u1619sd\u0100;a\u1625\u1626\u6221\u0461\u1630\u1632\u1634\u1636\u1638\u163A\u163C\u163E;\u69A8;\u69A9;\u69AA;\u69AB;\u69AC;\u69AD;\u69AE;\u69AFt\u0100;v\u1645\u1646\u621Fb\u0100;d\u164C\u164D\u62BE;\u699D\u0100pt\u1654\u1657h;\u6222\xBB\xB9arr;\u637C\u0100gp\u1663\u1667on;\u4105f;\uC000\u{1D552}\u0380;Eaeiop\u12C1\u167B\u167D\u1682\u1684\u1687\u168A;\u6A70cir;\u6A6F;\u624Ad;\u624Bs;\u4027rox\u0100;e\u12C1\u1692\xF1\u1683ing\u803B\xE5\u40E5\u0180cty\u16A1\u16A6\u16A8r;\uC000\u{1D4B6};\u402Amp\u0100;e\u12C1\u16AF\xF1\u0288ilde\u803B\xE3\u40E3ml\u803B\xE4\u40E4\u0100ci\u16C2\u16C8onin\xF4\u0272nt;\u6A11\u0800Nabcdefiklnoprsu\u16ED\u16F1\u1730\u173C\u1743\u1748\u1778\u177D\u17E0\u17E6\u1839\u1850\u170D\u193D\u1948\u1970ot;\u6AED\u0100cr\u16F6\u171Ek\u0200ceps\u1700\u1705\u170D\u1713ong;\u624Cpsilon;\u43F6rime;\u6035im\u0100;e\u171A\u171B\u623Dq;\u62CD\u0176\u1722\u1726ee;\u62BDed\u0100;g\u172C\u172D\u6305e\xBB\u172Drk\u0100;t\u135C\u1737brk;\u63B6\u0100oy\u1701\u1741;\u4431quo;\u601E\u0280cmprt\u1753\u175B\u1761\u1764\u1768aus\u0100;e\u010A\u0109ptyv;\u69B0s\xE9\u170Cno\xF5\u0113\u0180ahw\u176F\u1771\u1773;\u43B2;\u6136een;\u626Cr;\uC000\u{1D51F}g\u0380costuvw\u178D\u179D\u17B3\u17C1\u17D5\u17DB\u17DE\u0180aiu\u1794\u1796\u179A\xF0\u0760rc;\u65EFp\xBB\u1371\u0180dpt\u17A4\u17A8\u17ADot;\u6A00lus;\u6A01imes;\u6A02\u0271\u17B9\0\0\u17BEcup;\u6A06ar;\u6605riangle\u0100du\u17CD\u17D2own;\u65BDp;\u65B3plus;\u6A04e\xE5\u1444\xE5\u14ADarow;\u690D\u0180ako\u17ED\u1826\u1835\u0100cn\u17F2\u1823k\u0180lst\u17FA\u05AB\u1802ozenge;\u69EBriangle\u0200;dlr\u1812\u1813\u1818\u181D\u65B4own;\u65BEeft;\u65C2ight;\u65B8k;\u6423\u01B1\u182B\0\u1833\u01B2\u182F\0\u1831;\u6592;\u65914;\u6593ck;\u6588\u0100eo\u183E\u184D\u0100;q\u1843\u1846\uC000=\u20E5uiv;\uC000\u2261\u20E5t;\u6310\u0200ptwx\u1859\u185E\u1867\u186Cf;\uC000\u{1D553}\u0100;t\u13CB\u1863om\xBB\u13CCtie;\u62C8\u0600DHUVbdhmptuv\u1885\u1896\u18AA\u18BB\u18D7\u18DB\u18EC\u18FF\u1905\u190A\u1910\u1921\u0200LRlr\u188E\u1890\u1892\u1894;\u6557;\u6554;\u6556;\u6553\u0280;DUdu\u18A1\u18A2\u18A4\u18A6\u18A8\u6550;\u6566;\u6569;\u6564;\u6567\u0200LRlr\u18B3\u18B5\u18B7\u18B9;\u655D;\u655A;\u655C;\u6559\u0380;HLRhlr\u18CA\u18CB\u18CD\u18CF\u18D1\u18D3\u18D5\u6551;\u656C;\u6563;\u6560;\u656B;\u6562;\u655Fox;\u69C9\u0200LRlr\u18E4\u18E6\u18E8\u18EA;\u6555;\u6552;\u6510;\u650C\u0280;DUdu\u06BD\u18F7\u18F9\u18FB\u18FD;\u6565;\u6568;\u652C;\u6534inus;\u629Flus;\u629Eimes;\u62A0\u0200LRlr\u1919\u191B\u191D\u191F;\u655B;\u6558;\u6518;\u6514\u0380;HLRhlr\u1930\u1931\u1933\u1935\u1937\u1939\u193B\u6502;\u656A;\u6561;\u655E;\u653C;\u6524;\u651C\u0100ev\u0123\u1942bar\u803B\xA6\u40A6\u0200ceio\u1951\u1956\u195A\u1960r;\uC000\u{1D4B7}mi;\u604Fm\u0100;e\u171A\u171Cl\u0180;bh\u1968\u1969\u196B\u405C;\u69C5sub;\u67C8\u016C\u1974\u197El\u0100;e\u1979\u197A\u6022t\xBB\u197Ap\u0180;Ee\u012F\u1985\u1987;\u6AAE\u0100;q\u06DC\u06DB\u0CE1\u19A7\0\u19E8\u1A11\u1A15\u1A32\0\u1A37\u1A50\0\0\u1AB4\0\0\u1AC1\0\0\u1B21\u1B2E\u1B4D\u1B52\0\u1BFD\0\u1C0C\u0180cpr\u19AD\u19B2\u19DDute;\u4107\u0300;abcds\u19BF\u19C0\u19C4\u19CA\u19D5\u19D9\u6229nd;\u6A44rcup;\u6A49\u0100au\u19CF\u19D2p;\u6A4Bp;\u6A47ot;\u6A40;\uC000\u2229\uFE00\u0100eo\u19E2\u19E5t;\u6041\xEE\u0693\u0200aeiu\u19F0\u19FB\u1A01\u1A05\u01F0\u19F5\0\u19F8s;\u6A4Don;\u410Ddil\u803B\xE7\u40E7rc;\u4109ps\u0100;s\u1A0C\u1A0D\u6A4Cm;\u6A50ot;\u410B\u0180dmn\u1A1B\u1A20\u1A26il\u80BB\xB8\u01ADptyv;\u69B2t\u8100\xA2;e\u1A2D\u1A2E\u40A2r\xE4\u01B2r;\uC000\u{1D520}\u0180cei\u1A3D\u1A40\u1A4Dy;\u4447ck\u0100;m\u1A47\u1A48\u6713ark\xBB\u1A48;\u43C7r\u0380;Ecefms\u1A5F\u1A60\u1A62\u1A6B\u1AA4\u1AAA\u1AAE\u65CB;\u69C3\u0180;el\u1A69\u1A6A\u1A6D\u42C6q;\u6257e\u0261\u1A74\0\0\u1A88rrow\u0100lr\u1A7C\u1A81eft;\u61BAight;\u61BB\u0280RSacd\u1A92\u1A94\u1A96\u1A9A\u1A9F\xBB\u0F47;\u64C8st;\u629Birc;\u629Aash;\u629Dnint;\u6A10id;\u6AEFcir;\u69C2ubs\u0100;u\u1ABB\u1ABC\u6663it\xBB\u1ABC\u02EC\u1AC7\u1AD4\u1AFA\0\u1B0Aon\u0100;e\u1ACD\u1ACE\u403A\u0100;q\xC7\xC6\u026D\u1AD9\0\0\u1AE2a\u0100;t\u1ADE\u1ADF\u402C;\u4040\u0180;fl\u1AE8\u1AE9\u1AEB\u6201\xEE\u1160e\u0100mx\u1AF1\u1AF6ent\xBB\u1AE9e\xF3\u024D\u01E7\u1AFE\0\u1B07\u0100;d\u12BB\u1B02ot;\u6A6Dn\xF4\u0246\u0180fry\u1B10\u1B14\u1B17;\uC000\u{1D554}o\xE4\u0254\u8100\xA9;s\u0155\u1B1Dr;\u6117\u0100ao\u1B25\u1B29rr;\u61B5ss;\u6717\u0100cu\u1B32\u1B37r;\uC000\u{1D4B8}\u0100bp\u1B3C\u1B44\u0100;e\u1B41\u1B42\u6ACF;\u6AD1\u0100;e\u1B49\u1B4A\u6AD0;\u6AD2dot;\u62EF\u0380delprvw\u1B60\u1B6C\u1B77\u1B82\u1BAC\u1BD4\u1BF9arr\u0100lr\u1B68\u1B6A;\u6938;\u6935\u0270\u1B72\0\0\u1B75r;\u62DEc;\u62DFarr\u0100;p\u1B7F\u1B80\u61B6;\u693D\u0300;bcdos\u1B8F\u1B90\u1B96\u1BA1\u1BA5\u1BA8\u622Arcap;\u6A48\u0100au\u1B9B\u1B9Ep;\u6A46p;\u6A4Aot;\u628Dr;\u6A45;\uC000\u222A\uFE00\u0200alrv\u1BB5\u1BBF\u1BDE\u1BE3rr\u0100;m\u1BBC\u1BBD\u61B7;\u693Cy\u0180evw\u1BC7\u1BD4\u1BD8q\u0270\u1BCE\0\0\u1BD2re\xE3\u1B73u\xE3\u1B75ee;\u62CEedge;\u62CFen\u803B\xA4\u40A4earrow\u0100lr\u1BEE\u1BF3eft\xBB\u1B80ight\xBB\u1BBDe\xE4\u1BDD\u0100ci\u1C01\u1C07onin\xF4\u01F7nt;\u6231lcty;\u632D\u0980AHabcdefhijlorstuwz\u1C38\u1C3B\u1C3F\u1C5D\u1C69\u1C75\u1C8A\u1C9E\u1CAC\u1CB7\u1CFB\u1CFF\u1D0D\u1D7B\u1D91\u1DAB\u1DBB\u1DC6\u1DCDr\xF2\u0381ar;\u6965\u0200glrs\u1C48\u1C4D\u1C52\u1C54ger;\u6020eth;\u6138\xF2\u1133h\u0100;v\u1C5A\u1C5B\u6010\xBB\u090A\u016B\u1C61\u1C67arow;\u690Fa\xE3\u0315\u0100ay\u1C6E\u1C73ron;\u410F;\u4434\u0180;ao\u0332\u1C7C\u1C84\u0100gr\u02BF\u1C81r;\u61CAtseq;\u6A77\u0180glm\u1C91\u1C94\u1C98\u803B\xB0\u40B0ta;\u43B4ptyv;\u69B1\u0100ir\u1CA3\u1CA8sht;\u697F;\uC000\u{1D521}ar\u0100lr\u1CB3\u1CB5\xBB\u08DC\xBB\u101E\u0280aegsv\u1CC2\u0378\u1CD6\u1CDC\u1CE0m\u0180;os\u0326\u1CCA\u1CD4nd\u0100;s\u0326\u1CD1uit;\u6666amma;\u43DDin;\u62F2\u0180;io\u1CE7\u1CE8\u1CF8\u40F7de\u8100\xF7;o\u1CE7\u1CF0ntimes;\u62C7n\xF8\u1CF7cy;\u4452c\u026F\u1D06\0\0\u1D0Arn;\u631Eop;\u630D\u0280lptuw\u1D18\u1D1D\u1D22\u1D49\u1D55lar;\u4024f;\uC000\u{1D555}\u0280;emps\u030B\u1D2D\u1D37\u1D3D\u1D42q\u0100;d\u0352\u1D33ot;\u6251inus;\u6238lus;\u6214quare;\u62A1blebarwedg\xE5\xFAn\u0180adh\u112E\u1D5D\u1D67ownarrow\xF3\u1C83arpoon\u0100lr\u1D72\u1D76ef\xF4\u1CB4igh\xF4\u1CB6\u0162\u1D7F\u1D85karo\xF7\u0F42\u026F\u1D8A\0\0\u1D8Ern;\u631Fop;\u630C\u0180cot\u1D98\u1DA3\u1DA6\u0100ry\u1D9D\u1DA1;\uC000\u{1D4B9};\u4455l;\u69F6rok;\u4111\u0100dr\u1DB0\u1DB4ot;\u62F1i\u0100;f\u1DBA\u1816\u65BF\u0100ah\u1DC0\u1DC3r\xF2\u0429a\xF2\u0FA6angle;\u69A6\u0100ci\u1DD2\u1DD5y;\u445Fgrarr;\u67FF\u0900Dacdefglmnopqrstux\u1E01\u1E09\u1E19\u1E38\u0578\u1E3C\u1E49\u1E61\u1E7E\u1EA5\u1EAF\u1EBD\u1EE1\u1F2A\u1F37\u1F44\u1F4E\u1F5A\u0100Do\u1E06\u1D34o\xF4\u1C89\u0100cs\u1E0E\u1E14ute\u803B\xE9\u40E9ter;\u6A6E\u0200aioy\u1E22\u1E27\u1E31\u1E36ron;\u411Br\u0100;c\u1E2D\u1E2E\u6256\u803B\xEA\u40EAlon;\u6255;\u444Dot;\u4117\u0100Dr\u1E41\u1E45ot;\u6252;\uC000\u{1D522}\u0180;rs\u1E50\u1E51\u1E57\u6A9Aave\u803B\xE8\u40E8\u0100;d\u1E5C\u1E5D\u6A96ot;\u6A98\u0200;ils\u1E6A\u1E6B\u1E72\u1E74\u6A99nters;\u63E7;\u6113\u0100;d\u1E79\u1E7A\u6A95ot;\u6A97\u0180aps\u1E85\u1E89\u1E97cr;\u4113ty\u0180;sv\u1E92\u1E93\u1E95\u6205et\xBB\u1E93p\u01001;\u1E9D\u1EA4\u0133\u1EA1\u1EA3;\u6004;\u6005\u6003\u0100gs\u1EAA\u1EAC;\u414Bp;\u6002\u0100gp\u1EB4\u1EB8on;\u4119f;\uC000\u{1D556}\u0180als\u1EC4\u1ECE\u1ED2r\u0100;s\u1ECA\u1ECB\u62D5l;\u69E3us;\u6A71i\u0180;lv\u1EDA\u1EDB\u1EDF\u43B5on\xBB\u1EDB;\u43F5\u0200csuv\u1EEA\u1EF3\u1F0B\u1F23\u0100io\u1EEF\u1E31rc\xBB\u1E2E\u0269\u1EF9\0\0\u1EFB\xED\u0548ant\u0100gl\u1F02\u1F06tr\xBB\u1E5Dess\xBB\u1E7A\u0180aei\u1F12\u1F16\u1F1Als;\u403Dst;\u625Fv\u0100;D\u0235\u1F20D;\u6A78parsl;\u69E5\u0100Da\u1F2F\u1F33ot;\u6253rr;\u6971\u0180cdi\u1F3E\u1F41\u1EF8r;\u612Fo\xF4\u0352\u0100ah\u1F49\u1F4B;\u43B7\u803B\xF0\u40F0\u0100mr\u1F53\u1F57l\u803B\xEB\u40EBo;\u60AC\u0180cip\u1F61\u1F64\u1F67l;\u4021s\xF4\u056E\u0100eo\u1F6C\u1F74ctatio\xEE\u0559nential\xE5\u0579\u09E1\u1F92\0\u1F9E\0\u1FA1\u1FA7\0\0\u1FC6\u1FCC\0\u1FD3\0\u1FE6\u1FEA\u2000\0\u2008\u205Allingdotse\xF1\u1E44y;\u4444male;\u6640\u0180ilr\u1FAD\u1FB3\u1FC1lig;\u8000\uFB03\u0269\u1FB9\0\0\u1FBDg;\u8000\uFB00ig;\u8000\uFB04;\uC000\u{1D523}lig;\u8000\uFB01lig;\uC000fj\u0180alt\u1FD9\u1FDC\u1FE1t;\u666Dig;\u8000\uFB02ns;\u65B1of;\u4192\u01F0\u1FEE\0\u1FF3f;\uC000\u{1D557}\u0100ak\u05BF\u1FF7\u0100;v\u1FFC\u1FFD\u62D4;\u6AD9artint;\u6A0D\u0100ao\u200C\u2055\u0100cs\u2011\u2052\u03B1\u201A\u2030\u2038\u2045\u2048\0\u2050\u03B2\u2022\u2025\u2027\u202A\u202C\0\u202E\u803B\xBD\u40BD;\u6153\u803B\xBC\u40BC;\u6155;\u6159;\u615B\u01B3\u2034\0\u2036;\u6154;\u6156\u02B4\u203E\u2041\0\0\u2043\u803B\xBE\u40BE;\u6157;\u615C5;\u6158\u01B6\u204C\0\u204E;\u615A;\u615D8;\u615El;\u6044wn;\u6322cr;\uC000\u{1D4BB}\u0880Eabcdefgijlnorstv\u2082\u2089\u209F\u20A5\u20B0\u20B4\u20F0\u20F5\u20FA\u20FF\u2103\u2112\u2138\u0317\u213E\u2152\u219E\u0100;l\u064D\u2087;\u6A8C\u0180cmp\u2090\u2095\u209Dute;\u41F5ma\u0100;d\u209C\u1CDA\u43B3;\u6A86reve;\u411F\u0100iy\u20AA\u20AErc;\u411D;\u4433ot;\u4121\u0200;lqs\u063E\u0642\u20BD\u20C9\u0180;qs\u063E\u064C\u20C4lan\xF4\u0665\u0200;cdl\u0665\u20D2\u20D5\u20E5c;\u6AA9ot\u0100;o\u20DC\u20DD\u6A80\u0100;l\u20E2\u20E3\u6A82;\u6A84\u0100;e\u20EA\u20ED\uC000\u22DB\uFE00s;\u6A94r;\uC000\u{1D524}\u0100;g\u0673\u061Bmel;\u6137cy;\u4453\u0200;Eaj\u065A\u210C\u210E\u2110;\u6A92;\u6AA5;\u6AA4\u0200Eaes\u211B\u211D\u2129\u2134;\u6269p\u0100;p\u2123\u2124\u6A8Arox\xBB\u2124\u0100;q\u212E\u212F\u6A88\u0100;q\u212E\u211Bim;\u62E7pf;\uC000\u{1D558}\u0100ci\u2143\u2146r;\u610Am\u0180;el\u066B\u214E\u2150;\u6A8E;\u6A90\u8300>;cdlqr\u05EE\u2160\u216A\u216E\u2173\u2179\u0100ci\u2165\u2167;\u6AA7r;\u6A7Aot;\u62D7Par;\u6995uest;\u6A7C\u0280adels\u2184\u216A\u2190\u0656\u219B\u01F0\u2189\0\u218Epro\xF8\u209Er;\u6978q\u0100lq\u063F\u2196les\xF3\u2088i\xED\u066B\u0100en\u21A3\u21ADrtneqq;\uC000\u2269\uFE00\xC5\u21AA\u0500Aabcefkosy\u21C4\u21C7\u21F1\u21F5\u21FA\u2218\u221D\u222F\u2268\u227Dr\xF2\u03A0\u0200ilmr\u21D0\u21D4\u21D7\u21DBrs\xF0\u1484f\xBB\u2024il\xF4\u06A9\u0100dr\u21E0\u21E4cy;\u444A\u0180;cw\u08F4\u21EB\u21EFir;\u6948;\u61ADar;\u610Firc;\u4125\u0180alr\u2201\u220E\u2213rts\u0100;u\u2209\u220A\u6665it\xBB\u220Alip;\u6026con;\u62B9r;\uC000\u{1D525}s\u0100ew\u2223\u2229arow;\u6925arow;\u6926\u0280amopr\u223A\u223E\u2243\u225E\u2263rr;\u61FFtht;\u623Bk\u0100lr\u2249\u2253eftarrow;\u61A9ightarrow;\u61AAf;\uC000\u{1D559}bar;\u6015\u0180clt\u226F\u2274\u2278r;\uC000\u{1D4BD}as\xE8\u21F4rok;\u4127\u0100bp\u2282\u2287ull;\u6043hen\xBB\u1C5B\u0AE1\u22A3\0\u22AA\0\u22B8\u22C5\u22CE\0\u22D5\u22F3\0\0\u22F8\u2322\u2367\u2362\u237F\0\u2386\u23AA\u23B4cute\u803B\xED\u40ED\u0180;iy\u0771\u22B0\u22B5rc\u803B\xEE\u40EE;\u4438\u0100cx\u22BC\u22BFy;\u4435cl\u803B\xA1\u40A1\u0100fr\u039F\u22C9;\uC000\u{1D526}rave\u803B\xEC\u40EC\u0200;ino\u073E\u22DD\u22E9\u22EE\u0100in\u22E2\u22E6nt;\u6A0Ct;\u622Dfin;\u69DCta;\u6129lig;\u4133\u0180aop\u22FE\u231A\u231D\u0180cgt\u2305\u2308\u2317r;\u412B\u0180elp\u071F\u230F\u2313in\xE5\u078Ear\xF4\u0720h;\u4131f;\u62B7ed;\u41B5\u0280;cfot\u04F4\u232C\u2331\u233D\u2341are;\u6105in\u0100;t\u2338\u2339\u621Eie;\u69DDdo\xF4\u2319\u0280;celp\u0757\u234C\u2350\u235B\u2361al;\u62BA\u0100gr\u2355\u2359er\xF3\u1563\xE3\u234Darhk;\u6A17rod;\u6A3C\u0200cgpt\u236F\u2372\u2376\u237By;\u4451on;\u412Ff;\uC000\u{1D55A}a;\u43B9uest\u803B\xBF\u40BF\u0100ci\u238A\u238Fr;\uC000\u{1D4BE}n\u0280;Edsv\u04F4\u239B\u239D\u23A1\u04F3;\u62F9ot;\u62F5\u0100;v\u23A6\u23A7\u62F4;\u62F3\u0100;i\u0777\u23AElde;\u4129\u01EB\u23B8\0\u23BCcy;\u4456l\u803B\xEF\u40EF\u0300cfmosu\u23CC\u23D7\u23DC\u23E1\u23E7\u23F5\u0100iy\u23D1\u23D5rc;\u4135;\u4439r;\uC000\u{1D527}ath;\u4237pf;\uC000\u{1D55B}\u01E3\u23EC\0\u23F1r;\uC000\u{1D4BF}rcy;\u4458kcy;\u4454\u0400acfghjos\u240B\u2416\u2422\u2427\u242D\u2431\u2435\u243Bppa\u0100;v\u2413\u2414\u43BA;\u43F0\u0100ey\u241B\u2420dil;\u4137;\u443Ar;\uC000\u{1D528}reen;\u4138cy;\u4445cy;\u445Cpf;\uC000\u{1D55C}cr;\uC000\u{1D4C0}\u0B80ABEHabcdefghjlmnoprstuv\u2470\u2481\u2486\u248D\u2491\u250E\u253D\u255A\u2580\u264E\u265E\u2665\u2679\u267D\u269A\u26B2\u26D8\u275D\u2768\u278B\u27C0\u2801\u2812\u0180art\u2477\u247A\u247Cr\xF2\u09C6\xF2\u0395ail;\u691Barr;\u690E\u0100;g\u0994\u248B;\u6A8Bar;\u6962\u0963\u24A5\0\u24AA\0\u24B1\0\0\0\0\0\u24B5\u24BA\0\u24C6\u24C8\u24CD\0\u24F9ute;\u413Amptyv;\u69B4ra\xEE\u084Cbda;\u43BBg\u0180;dl\u088E\u24C1\u24C3;\u6991\xE5\u088E;\u6A85uo\u803B\xAB\u40ABr\u0400;bfhlpst\u0899\u24DE\u24E6\u24E9\u24EB\u24EE\u24F1\u24F5\u0100;f\u089D\u24E3s;\u691Fs;\u691D\xEB\u2252p;\u61ABl;\u6939im;\u6973l;\u61A2\u0180;ae\u24FF\u2500\u2504\u6AABil;\u6919\u0100;s\u2509\u250A\u6AAD;\uC000\u2AAD\uFE00\u0180abr\u2515\u2519\u251Drr;\u690Crk;\u6772\u0100ak\u2522\u252Cc\u0100ek\u2528\u252A;\u407B;\u405B\u0100es\u2531\u2533;\u698Bl\u0100du\u2539\u253B;\u698F;\u698D\u0200aeuy\u2546\u254B\u2556\u2558ron;\u413E\u0100di\u2550\u2554il;\u413C\xEC\u08B0\xE2\u2529;\u443B\u0200cqrs\u2563\u2566\u256D\u257Da;\u6936uo\u0100;r\u0E19\u1746\u0100du\u2572\u2577har;\u6967shar;\u694Bh;\u61B2\u0280;fgqs\u258B\u258C\u0989\u25F3\u25FF\u6264t\u0280ahlrt\u2598\u25A4\u25B7\u25C2\u25E8rrow\u0100;t\u0899\u25A1a\xE9\u24F6arpoon\u0100du\u25AF\u25B4own\xBB\u045Ap\xBB\u0966eftarrows;\u61C7ight\u0180ahs\u25CD\u25D6\u25DErrow\u0100;s\u08F4\u08A7arpoon\xF3\u0F98quigarro\xF7\u21F0hreetimes;\u62CB\u0180;qs\u258B\u0993\u25FAlan\xF4\u09AC\u0280;cdgs\u09AC\u260A\u260D\u261D\u2628c;\u6AA8ot\u0100;o\u2614\u2615\u6A7F\u0100;r\u261A\u261B\u6A81;\u6A83\u0100;e\u2622\u2625\uC000\u22DA\uFE00s;\u6A93\u0280adegs\u2633\u2639\u263D\u2649\u264Bppro\xF8\u24C6ot;\u62D6q\u0100gq\u2643\u2645\xF4\u0989gt\xF2\u248C\xF4\u099Bi\xED\u09B2\u0180ilr\u2655\u08E1\u265Asht;\u697C;\uC000\u{1D529}\u0100;E\u099C\u2663;\u6A91\u0161\u2669\u2676r\u0100du\u25B2\u266E\u0100;l\u0965\u2673;\u696Alk;\u6584cy;\u4459\u0280;acht\u0A48\u2688\u268B\u2691\u2696r\xF2\u25C1orne\xF2\u1D08ard;\u696Bri;\u65FA\u0100io\u269F\u26A4dot;\u4140ust\u0100;a\u26AC\u26AD\u63B0che\xBB\u26AD\u0200Eaes\u26BB\u26BD\u26C9\u26D4;\u6268p\u0100;p\u26C3\u26C4\u6A89rox\xBB\u26C4\u0100;q\u26CE\u26CF\u6A87\u0100;q\u26CE\u26BBim;\u62E6\u0400abnoptwz\u26E9\u26F4\u26F7\u271A\u272F\u2741\u2747\u2750\u0100nr\u26EE\u26F1g;\u67ECr;\u61FDr\xEB\u08C1g\u0180lmr\u26FF\u270D\u2714eft\u0100ar\u09E6\u2707ight\xE1\u09F2apsto;\u67FCight\xE1\u09FDparrow\u0100lr\u2725\u2729ef\xF4\u24EDight;\u61AC\u0180afl\u2736\u2739\u273Dr;\u6985;\uC000\u{1D55D}us;\u6A2Dimes;\u6A34\u0161\u274B\u274Fst;\u6217\xE1\u134E\u0180;ef\u2757\u2758\u1800\u65CAnge\xBB\u2758ar\u0100;l\u2764\u2765\u4028t;\u6993\u0280achmt\u2773\u2776\u277C\u2785\u2787r\xF2\u08A8orne\xF2\u1D8Car\u0100;d\u0F98\u2783;\u696D;\u600Eri;\u62BF\u0300achiqt\u2798\u279D\u0A40\u27A2\u27AE\u27BBquo;\u6039r;\uC000\u{1D4C1}m\u0180;eg\u09B2\u27AA\u27AC;\u6A8D;\u6A8F\u0100bu\u252A\u27B3o\u0100;r\u0E1F\u27B9;\u601Arok;\u4142\u8400<;cdhilqr\u082B\u27D2\u2639\u27DC\u27E0\u27E5\u27EA\u27F0\u0100ci\u27D7\u27D9;\u6AA6r;\u6A79re\xE5\u25F2mes;\u62C9arr;\u6976uest;\u6A7B\u0100Pi\u27F5\u27F9ar;\u6996\u0180;ef\u2800\u092D\u181B\u65C3r\u0100du\u2807\u280Dshar;\u694Ahar;\u6966\u0100en\u2817\u2821rtneqq;\uC000\u2268\uFE00\xC5\u281E\u0700Dacdefhilnopsu\u2840\u2845\u2882\u288E\u2893\u28A0\u28A5\u28A8\u28DA\u28E2\u28E4\u0A83\u28F3\u2902Dot;\u623A\u0200clpr\u284E\u2852\u2863\u287Dr\u803B\xAF\u40AF\u0100et\u2857\u2859;\u6642\u0100;e\u285E\u285F\u6720se\xBB\u285F\u0100;s\u103B\u2868to\u0200;dlu\u103B\u2873\u2877\u287Bow\xEE\u048Cef\xF4\u090F\xF0\u13D1ker;\u65AE\u0100oy\u2887\u288Cmma;\u6A29;\u443Cash;\u6014asuredangle\xBB\u1626r;\uC000\u{1D52A}o;\u6127\u0180cdn\u28AF\u28B4\u28C9ro\u803B\xB5\u40B5\u0200;acd\u1464\u28BD\u28C0\u28C4s\xF4\u16A7ir;\u6AF0ot\u80BB\xB7\u01B5us\u0180;bd\u28D2\u1903\u28D3\u6212\u0100;u\u1D3C\u28D8;\u6A2A\u0163\u28DE\u28E1p;\u6ADB\xF2\u2212\xF0\u0A81\u0100dp\u28E9\u28EEels;\u62A7f;\uC000\u{1D55E}\u0100ct\u28F8\u28FDr;\uC000\u{1D4C2}pos\xBB\u159D\u0180;lm\u2909\u290A\u290D\u43BCtimap;\u62B8\u0C00GLRVabcdefghijlmoprstuvw\u2942\u2953\u297E\u2989\u2998\u29DA\u29E9\u2A15\u2A1A\u2A58\u2A5D\u2A83\u2A95\u2AA4\u2AA8\u2B04\u2B07\u2B44\u2B7F\u2BAE\u2C34\u2C67\u2C7C\u2CE9\u0100gt\u2947\u294B;\uC000\u22D9\u0338\u0100;v\u2950\u0BCF\uC000\u226B\u20D2\u0180elt\u295A\u2972\u2976ft\u0100ar\u2961\u2967rrow;\u61CDightarrow;\u61CE;\uC000\u22D8\u0338\u0100;v\u297B\u0C47\uC000\u226A\u20D2ightarrow;\u61CF\u0100Dd\u298E\u2993ash;\u62AFash;\u62AE\u0280bcnpt\u29A3\u29A7\u29AC\u29B1\u29CCla\xBB\u02DEute;\u4144g;\uC000\u2220\u20D2\u0280;Eiop\u0D84\u29BC\u29C0\u29C5\u29C8;\uC000\u2A70\u0338d;\uC000\u224B\u0338s;\u4149ro\xF8\u0D84ur\u0100;a\u29D3\u29D4\u666El\u0100;s\u29D3\u0B38\u01F3\u29DF\0\u29E3p\u80BB\xA0\u0B37mp\u0100;e\u0BF9\u0C00\u0280aeouy\u29F4\u29FE\u2A03\u2A10\u2A13\u01F0\u29F9\0\u29FB;\u6A43on;\u4148dil;\u4146ng\u0100;d\u0D7E\u2A0Aot;\uC000\u2A6D\u0338p;\u6A42;\u443Dash;\u6013\u0380;Aadqsx\u0B92\u2A29\u2A2D\u2A3B\u2A41\u2A45\u2A50rr;\u61D7r\u0100hr\u2A33\u2A36k;\u6924\u0100;o\u13F2\u13F0ot;\uC000\u2250\u0338ui\xF6\u0B63\u0100ei\u2A4A\u2A4Ear;\u6928\xED\u0B98ist\u0100;s\u0BA0\u0B9Fr;\uC000\u{1D52B}\u0200Eest\u0BC5\u2A66\u2A79\u2A7C\u0180;qs\u0BBC\u2A6D\u0BE1\u0180;qs\u0BBC\u0BC5\u2A74lan\xF4\u0BE2i\xED\u0BEA\u0100;r\u0BB6\u2A81\xBB\u0BB7\u0180Aap\u2A8A\u2A8D\u2A91r\xF2\u2971rr;\u61AEar;\u6AF2\u0180;sv\u0F8D\u2A9C\u0F8C\u0100;d\u2AA1\u2AA2\u62FC;\u62FAcy;\u445A\u0380AEadest\u2AB7\u2ABA\u2ABE\u2AC2\u2AC5\u2AF6\u2AF9r\xF2\u2966;\uC000\u2266\u0338rr;\u619Ar;\u6025\u0200;fqs\u0C3B\u2ACE\u2AE3\u2AEFt\u0100ar\u2AD4\u2AD9rro\xF7\u2AC1ightarro\xF7\u2A90\u0180;qs\u0C3B\u2ABA\u2AEAlan\xF4\u0C55\u0100;s\u0C55\u2AF4\xBB\u0C36i\xED\u0C5D\u0100;r\u0C35\u2AFEi\u0100;e\u0C1A\u0C25i\xE4\u0D90\u0100pt\u2B0C\u2B11f;\uC000\u{1D55F}\u8180\xAC;in\u2B19\u2B1A\u2B36\u40ACn\u0200;Edv\u0B89\u2B24\u2B28\u2B2E;\uC000\u22F9\u0338ot;\uC000\u22F5\u0338\u01E1\u0B89\u2B33\u2B35;\u62F7;\u62F6i\u0100;v\u0CB8\u2B3C\u01E1\u0CB8\u2B41\u2B43;\u62FE;\u62FD\u0180aor\u2B4B\u2B63\u2B69r\u0200;ast\u0B7B\u2B55\u2B5A\u2B5Flle\xEC\u0B7Bl;\uC000\u2AFD\u20E5;\uC000\u2202\u0338lint;\u6A14\u0180;ce\u0C92\u2B70\u2B73u\xE5\u0CA5\u0100;c\u0C98\u2B78\u0100;e\u0C92\u2B7D\xF1\u0C98\u0200Aait\u2B88\u2B8B\u2B9D\u2BA7r\xF2\u2988rr\u0180;cw\u2B94\u2B95\u2B99\u619B;\uC000\u2933\u0338;\uC000\u219D\u0338ghtarrow\xBB\u2B95ri\u0100;e\u0CCB\u0CD6\u0380chimpqu\u2BBD\u2BCD\u2BD9\u2B04\u0B78\u2BE4\u2BEF\u0200;cer\u0D32\u2BC6\u0D37\u2BC9u\xE5\u0D45;\uC000\u{1D4C3}ort\u026D\u2B05\0\0\u2BD6ar\xE1\u2B56m\u0100;e\u0D6E\u2BDF\u0100;q\u0D74\u0D73su\u0100bp\u2BEB\u2BED\xE5\u0CF8\xE5\u0D0B\u0180bcp\u2BF6\u2C11\u2C19\u0200;Ees\u2BFF\u2C00\u0D22\u2C04\u6284;\uC000\u2AC5\u0338et\u0100;e\u0D1B\u2C0Bq\u0100;q\u0D23\u2C00c\u0100;e\u0D32\u2C17\xF1\u0D38\u0200;Ees\u2C22\u2C23\u0D5F\u2C27\u6285;\uC000\u2AC6\u0338et\u0100;e\u0D58\u2C2Eq\u0100;q\u0D60\u2C23\u0200gilr\u2C3D\u2C3F\u2C45\u2C47\xEC\u0BD7lde\u803B\xF1\u40F1\xE7\u0C43iangle\u0100lr\u2C52\u2C5Ceft\u0100;e\u0C1A\u2C5A\xF1\u0C26ight\u0100;e\u0CCB\u2C65\xF1\u0CD7\u0100;m\u2C6C\u2C6D\u43BD\u0180;es\u2C74\u2C75\u2C79\u4023ro;\u6116p;\u6007\u0480DHadgilrs\u2C8F\u2C94\u2C99\u2C9E\u2CA3\u2CB0\u2CB6\u2CD3\u2CE3ash;\u62ADarr;\u6904p;\uC000\u224D\u20D2ash;\u62AC\u0100et\u2CA8\u2CAC;\uC000\u2265\u20D2;\uC000>\u20D2nfin;\u69DE\u0180Aet\u2CBD\u2CC1\u2CC5rr;\u6902;\uC000\u2264\u20D2\u0100;r\u2CCA\u2CCD\uC000<\u20D2ie;\uC000\u22B4\u20D2\u0100At\u2CD8\u2CDCrr;\u6903rie;\uC000\u22B5\u20D2im;\uC000\u223C\u20D2\u0180Aan\u2CF0\u2CF4\u2D02rr;\u61D6r\u0100hr\u2CFA\u2CFDk;\u6923\u0100;o\u13E7\u13E5ear;\u6927\u1253\u1A95\0\0\0\0\0\0\0\0\0\0\0\0\0\u2D2D\0\u2D38\u2D48\u2D60\u2D65\u2D72\u2D84\u1B07\0\0\u2D8D\u2DAB\0\u2DC8\u2DCE\0\u2DDC\u2E19\u2E2B\u2E3E\u2E43\u0100cs\u2D31\u1A97ute\u803B\xF3\u40F3\u0100iy\u2D3C\u2D45r\u0100;c\u1A9E\u2D42\u803B\xF4\u40F4;\u443E\u0280abios\u1AA0\u2D52\u2D57\u01C8\u2D5Alac;\u4151v;\u6A38old;\u69BClig;\u4153\u0100cr\u2D69\u2D6Dir;\u69BF;\uC000\u{1D52C}\u036F\u2D79\0\0\u2D7C\0\u2D82n;\u42DBave\u803B\xF2\u40F2;\u69C1\u0100bm\u2D88\u0DF4ar;\u69B5\u0200acit\u2D95\u2D98\u2DA5\u2DA8r\xF2\u1A80\u0100ir\u2D9D\u2DA0r;\u69BEoss;\u69BBn\xE5\u0E52;\u69C0\u0180aei\u2DB1\u2DB5\u2DB9cr;\u414Dga;\u43C9\u0180cdn\u2DC0\u2DC5\u01CDron;\u43BF;\u69B6pf;\uC000\u{1D560}\u0180ael\u2DD4\u2DD7\u01D2r;\u69B7rp;\u69B9\u0380;adiosv\u2DEA\u2DEB\u2DEE\u2E08\u2E0D\u2E10\u2E16\u6228r\xF2\u1A86\u0200;efm\u2DF7\u2DF8\u2E02\u2E05\u6A5Dr\u0100;o\u2DFE\u2DFF\u6134f\xBB\u2DFF\u803B\xAA\u40AA\u803B\xBA\u40BAgof;\u62B6r;\u6A56lope;\u6A57;\u6A5B\u0180clo\u2E1F\u2E21\u2E27\xF2\u2E01ash\u803B\xF8\u40F8l;\u6298i\u016C\u2E2F\u2E34de\u803B\xF5\u40F5es\u0100;a\u01DB\u2E3As;\u6A36ml\u803B\xF6\u40F6bar;\u633D\u0AE1\u2E5E\0\u2E7D\0\u2E80\u2E9D\0\u2EA2\u2EB9\0\0\u2ECB\u0E9C\0\u2F13\0\0\u2F2B\u2FBC\0\u2FC8r\u0200;ast\u0403\u2E67\u2E72\u0E85\u8100\xB6;l\u2E6D\u2E6E\u40B6le\xEC\u0403\u0269\u2E78\0\0\u2E7Bm;\u6AF3;\u6AFDy;\u443Fr\u0280cimpt\u2E8B\u2E8F\u2E93\u1865\u2E97nt;\u4025od;\u402Eil;\u6030enk;\u6031r;\uC000\u{1D52D}\u0180imo\u2EA8\u2EB0\u2EB4\u0100;v\u2EAD\u2EAE\u43C6;\u43D5ma\xF4\u0A76ne;\u660E\u0180;tv\u2EBF\u2EC0\u2EC8\u43C0chfork\xBB\u1FFD;\u43D6\u0100au\u2ECF\u2EDFn\u0100ck\u2ED5\u2EDDk\u0100;h\u21F4\u2EDB;\u610E\xF6\u21F4s\u0480;abcdemst\u2EF3\u2EF4\u1908\u2EF9\u2EFD\u2F04\u2F06\u2F0A\u2F0E\u402Bcir;\u6A23ir;\u6A22\u0100ou\u1D40\u2F02;\u6A25;\u6A72n\u80BB\xB1\u0E9Dim;\u6A26wo;\u6A27\u0180ipu\u2F19\u2F20\u2F25ntint;\u6A15f;\uC000\u{1D561}nd\u803B\xA3\u40A3\u0500;Eaceinosu\u0EC8\u2F3F\u2F41\u2F44\u2F47\u2F81\u2F89\u2F92\u2F7E\u2FB6;\u6AB3p;\u6AB7u\xE5\u0ED9\u0100;c\u0ECE\u2F4C\u0300;acens\u0EC8\u2F59\u2F5F\u2F66\u2F68\u2F7Eppro\xF8\u2F43urlye\xF1\u0ED9\xF1\u0ECE\u0180aes\u2F6F\u2F76\u2F7Approx;\u6AB9qq;\u6AB5im;\u62E8i\xED\u0EDFme\u0100;s\u2F88\u0EAE\u6032\u0180Eas\u2F78\u2F90\u2F7A\xF0\u2F75\u0180dfp\u0EEC\u2F99\u2FAF\u0180als\u2FA0\u2FA5\u2FAAlar;\u632Eine;\u6312urf;\u6313\u0100;t\u0EFB\u2FB4\xEF\u0EFBrel;\u62B0\u0100ci\u2FC0\u2FC5r;\uC000\u{1D4C5};\u43C8ncsp;\u6008\u0300fiopsu\u2FDA\u22E2\u2FDF\u2FE5\u2FEB\u2FF1r;\uC000\u{1D52E}pf;\uC000\u{1D562}rime;\u6057cr;\uC000\u{1D4C6}\u0180aeo\u2FF8\u3009\u3013t\u0100ei\u2FFE\u3005rnion\xF3\u06B0nt;\u6A16st\u0100;e\u3010\u3011\u403F\xF1\u1F19\xF4\u0F14\u0A80ABHabcdefhilmnoprstux\u3040\u3051\u3055\u3059\u30E0\u310E\u312B\u3147\u3162\u3172\u318E\u3206\u3215\u3224\u3229\u3258\u326E\u3272\u3290\u32B0\u32B7\u0180art\u3047\u304A\u304Cr\xF2\u10B3\xF2\u03DDail;\u691Car\xF2\u1C65ar;\u6964\u0380cdenqrt\u3068\u3075\u3078\u307F\u308F\u3094\u30CC\u0100eu\u306D\u3071;\uC000\u223D\u0331te;\u4155i\xE3\u116Emptyv;\u69B3g\u0200;del\u0FD1\u3089\u308B\u308D;\u6992;\u69A5\xE5\u0FD1uo\u803B\xBB\u40BBr\u0580;abcfhlpstw\u0FDC\u30AC\u30AF\u30B7\u30B9\u30BC\u30BE\u30C0\u30C3\u30C7\u30CAp;\u6975\u0100;f\u0FE0\u30B4s;\u6920;\u6933s;\u691E\xEB\u225D\xF0\u272El;\u6945im;\u6974l;\u61A3;\u619D\u0100ai\u30D1\u30D5il;\u691Ao\u0100;n\u30DB\u30DC\u6236al\xF3\u0F1E\u0180abr\u30E7\u30EA\u30EEr\xF2\u17E5rk;\u6773\u0100ak\u30F3\u30FDc\u0100ek\u30F9\u30FB;\u407D;\u405D\u0100es\u3102\u3104;\u698Cl\u0100du\u310A\u310C;\u698E;\u6990\u0200aeuy\u3117\u311C\u3127\u3129ron;\u4159\u0100di\u3121\u3125il;\u4157\xEC\u0FF2\xE2\u30FA;\u4440\u0200clqs\u3134\u3137\u313D\u3144a;\u6937dhar;\u6969uo\u0100;r\u020E\u020Dh;\u61B3\u0180acg\u314E\u315F\u0F44l\u0200;ips\u0F78\u3158\u315B\u109Cn\xE5\u10BBar\xF4\u0FA9t;\u65AD\u0180ilr\u3169\u1023\u316Esht;\u697D;\uC000\u{1D52F}\u0100ao\u3177\u3186r\u0100du\u317D\u317F\xBB\u047B\u0100;l\u1091\u3184;\u696C\u0100;v\u318B\u318C\u43C1;\u43F1\u0180gns\u3195\u31F9\u31FCht\u0300ahlrst\u31A4\u31B0\u31C2\u31D8\u31E4\u31EErrow\u0100;t\u0FDC\u31ADa\xE9\u30C8arpoon\u0100du\u31BB\u31BFow\xEE\u317Ep\xBB\u1092eft\u0100ah\u31CA\u31D0rrow\xF3\u0FEAarpoon\xF3\u0551ightarrows;\u61C9quigarro\xF7\u30CBhreetimes;\u62CCg;\u42DAingdotse\xF1\u1F32\u0180ahm\u320D\u3210\u3213r\xF2\u0FEAa\xF2\u0551;\u600Foust\u0100;a\u321E\u321F\u63B1che\xBB\u321Fmid;\u6AEE\u0200abpt\u3232\u323D\u3240\u3252\u0100nr\u3237\u323Ag;\u67EDr;\u61FEr\xEB\u1003\u0180afl\u3247\u324A\u324Er;\u6986;\uC000\u{1D563}us;\u6A2Eimes;\u6A35\u0100ap\u325D\u3267r\u0100;g\u3263\u3264\u4029t;\u6994olint;\u6A12ar\xF2\u31E3\u0200achq\u327B\u3280\u10BC\u3285quo;\u603Ar;\uC000\u{1D4C7}\u0100bu\u30FB\u328Ao\u0100;r\u0214\u0213\u0180hir\u3297\u329B\u32A0re\xE5\u31F8mes;\u62CAi\u0200;efl\u32AA\u1059\u1821\u32AB\u65B9tri;\u69CEluhar;\u6968;\u611E\u0D61\u32D5\u32DB\u32DF\u332C\u3338\u3371\0\u337A\u33A4\0\0\u33EC\u33F0\0\u3428\u3448\u345A\u34AD\u34B1\u34CA\u34F1\0\u3616\0\0\u3633cute;\u415Bqu\xEF\u27BA\u0500;Eaceinpsy\u11ED\u32F3\u32F5\u32FF\u3302\u330B\u330F\u331F\u3326\u3329;\u6AB4\u01F0\u32FA\0\u32FC;\u6AB8on;\u4161u\xE5\u11FE\u0100;d\u11F3\u3307il;\u415Frc;\u415D\u0180Eas\u3316\u3318\u331B;\u6AB6p;\u6ABAim;\u62E9olint;\u6A13i\xED\u1204;\u4441ot\u0180;be\u3334\u1D47\u3335\u62C5;\u6A66\u0380Aacmstx\u3346\u334A\u3357\u335B\u335E\u3363\u336Drr;\u61D8r\u0100hr\u3350\u3352\xEB\u2228\u0100;o\u0A36\u0A34t\u803B\xA7\u40A7i;\u403Bwar;\u6929m\u0100in\u3369\xF0nu\xF3\xF1t;\u6736r\u0100;o\u3376\u2055\uC000\u{1D530}\u0200acoy\u3382\u3386\u3391\u33A0rp;\u666F\u0100hy\u338B\u338Fcy;\u4449;\u4448rt\u026D\u3399\0\0\u339Ci\xE4\u1464ara\xEC\u2E6F\u803B\xAD\u40AD\u0100gm\u33A8\u33B4ma\u0180;fv\u33B1\u33B2\u33B2\u43C3;\u43C2\u0400;deglnpr\u12AB\u33C5\u33C9\u33CE\u33D6\u33DE\u33E1\u33E6ot;\u6A6A\u0100;q\u12B1\u12B0\u0100;E\u33D3\u33D4\u6A9E;\u6AA0\u0100;E\u33DB\u33DC\u6A9D;\u6A9Fe;\u6246lus;\u6A24arr;\u6972ar\xF2\u113D\u0200aeit\u33F8\u3408\u340F\u3417\u0100ls\u33FD\u3404lsetm\xE9\u336Ahp;\u6A33parsl;\u69E4\u0100dl\u1463\u3414e;\u6323\u0100;e\u341C\u341D\u6AAA\u0100;s\u3422\u3423\u6AAC;\uC000\u2AAC\uFE00\u0180flp\u342E\u3433\u3442tcy;\u444C\u0100;b\u3438\u3439\u402F\u0100;a\u343E\u343F\u69C4r;\u633Ff;\uC000\u{1D564}a\u0100dr\u344D\u0402es\u0100;u\u3454\u3455\u6660it\xBB\u3455\u0180csu\u3460\u3479\u349F\u0100au\u3465\u346Fp\u0100;s\u1188\u346B;\uC000\u2293\uFE00p\u0100;s\u11B4\u3475;\uC000\u2294\uFE00u\u0100bp\u347F\u348F\u0180;es\u1197\u119C\u3486et\u0100;e\u1197\u348D\xF1\u119D\u0180;es\u11A8\u11AD\u3496et\u0100;e\u11A8\u349D\xF1\u11AE\u0180;af\u117B\u34A6\u05B0r\u0165\u34AB\u05B1\xBB\u117Car\xF2\u1148\u0200cemt\u34B9\u34BE\u34C2\u34C5r;\uC000\u{1D4C8}tm\xEE\xF1i\xEC\u3415ar\xE6\u11BE\u0100ar\u34CE\u34D5r\u0100;f\u34D4\u17BF\u6606\u0100an\u34DA\u34EDight\u0100ep\u34E3\u34EApsilo\xEE\u1EE0h\xE9\u2EAFs\xBB\u2852\u0280bcmnp\u34FB\u355E\u1209\u358B\u358E\u0480;Edemnprs\u350E\u350F\u3511\u3515\u351E\u3523\u352C\u3531\u3536\u6282;\u6AC5ot;\u6ABD\u0100;d\u11DA\u351Aot;\u6AC3ult;\u6AC1\u0100Ee\u3528\u352A;\u6ACB;\u628Alus;\u6ABFarr;\u6979\u0180eiu\u353D\u3552\u3555t\u0180;en\u350E\u3545\u354Bq\u0100;q\u11DA\u350Feq\u0100;q\u352B\u3528m;\u6AC7\u0100bp\u355A\u355C;\u6AD5;\u6AD3c\u0300;acens\u11ED\u356C\u3572\u3579\u357B\u3326ppro\xF8\u32FAurlye\xF1\u11FE\xF1\u11F3\u0180aes\u3582\u3588\u331Bppro\xF8\u331Aq\xF1\u3317g;\u666A\u0680123;Edehlmnps\u35A9\u35AC\u35AF\u121C\u35B2\u35B4\u35C0\u35C9\u35D5\u35DA\u35DF\u35E8\u35ED\u803B\xB9\u40B9\u803B\xB2\u40B2\u803B\xB3\u40B3;\u6AC6\u0100os\u35B9\u35BCt;\u6ABEub;\u6AD8\u0100;d\u1222\u35C5ot;\u6AC4s\u0100ou\u35CF\u35D2l;\u67C9b;\u6AD7arr;\u697Bult;\u6AC2\u0100Ee\u35E4\u35E6;\u6ACC;\u628Blus;\u6AC0\u0180eiu\u35F4\u3609\u360Ct\u0180;en\u121C\u35FC\u3602q\u0100;q\u1222\u35B2eq\u0100;q\u35E7\u35E4m;\u6AC8\u0100bp\u3611\u3613;\u6AD4;\u6AD6\u0180Aan\u361C\u3620\u362Drr;\u61D9r\u0100hr\u3626\u3628\xEB\u222E\u0100;o\u0A2B\u0A29war;\u692Alig\u803B\xDF\u40DF\u0BE1\u3651\u365D\u3660\u12CE\u3673\u3679\0\u367E\u36C2\0\0\0\0\0\u36DB\u3703\0\u3709\u376C\0\0\0\u3787\u0272\u3656\0\0\u365Bget;\u6316;\u43C4r\xEB\u0E5F\u0180aey\u3666\u366B\u3670ron;\u4165dil;\u4163;\u4442lrec;\u6315r;\uC000\u{1D531}\u0200eiko\u3686\u369D\u36B5\u36BC\u01F2\u368B\0\u3691e\u01004f\u1284\u1281a\u0180;sv\u3698\u3699\u369B\u43B8ym;\u43D1\u0100cn\u36A2\u36B2k\u0100as\u36A8\u36AEppro\xF8\u12C1im\xBB\u12ACs\xF0\u129E\u0100as\u36BA\u36AE\xF0\u12C1rn\u803B\xFE\u40FE\u01EC\u031F\u36C6\u22E7es\u8180\xD7;bd\u36CF\u36D0\u36D8\u40D7\u0100;a\u190F\u36D5r;\u6A31;\u6A30\u0180eps\u36E1\u36E3\u3700\xE1\u2A4D\u0200;bcf\u0486\u36EC\u36F0\u36F4ot;\u6336ir;\u6AF1\u0100;o\u36F9\u36FC\uC000\u{1D565}rk;\u6ADA\xE1\u3362rime;\u6034\u0180aip\u370F\u3712\u3764d\xE5\u1248\u0380adempst\u3721\u374D\u3740\u3751\u3757\u375C\u375Fngle\u0280;dlqr\u3730\u3731\u3736\u3740\u3742\u65B5own\xBB\u1DBBeft\u0100;e\u2800\u373E\xF1\u092E;\u625Cight\u0100;e\u32AA\u374B\xF1\u105Aot;\u65ECinus;\u6A3Alus;\u6A39b;\u69CDime;\u6A3Bezium;\u63E2\u0180cht\u3772\u377D\u3781\u0100ry\u3777\u377B;\uC000\u{1D4C9};\u4446cy;\u445Brok;\u4167\u0100io\u378B\u378Ex\xF4\u1777head\u0100lr\u3797\u37A0eftarro\xF7\u084Fightarrow\xBB\u0F5D\u0900AHabcdfghlmoprstuw\u37D0\u37D3\u37D7\u37E4\u37F0\u37FC\u380E\u381C\u3823\u3834\u3851\u385D\u386B\u38A9\u38CC\u38D2\u38EA\u38F6r\xF2\u03EDar;\u6963\u0100cr\u37DC\u37E2ute\u803B\xFA\u40FA\xF2\u1150r\u01E3\u37EA\0\u37EDy;\u445Eve;\u416D\u0100iy\u37F5\u37FArc\u803B\xFB\u40FB;\u4443\u0180abh\u3803\u3806\u380Br\xF2\u13ADlac;\u4171a\xF2\u13C3\u0100ir\u3813\u3818sht;\u697E;\uC000\u{1D532}rave\u803B\xF9\u40F9\u0161\u3827\u3831r\u0100lr\u382C\u382E\xBB\u0957\xBB\u1083lk;\u6580\u0100ct\u3839\u384D\u026F\u383F\0\0\u384Arn\u0100;e\u3845\u3846\u631Cr\xBB\u3846op;\u630Fri;\u65F8\u0100al\u3856\u385Acr;\u416B\u80BB\xA8\u0349\u0100gp\u3862\u3866on;\u4173f;\uC000\u{1D566}\u0300adhlsu\u114B\u3878\u387D\u1372\u3891\u38A0own\xE1\u13B3arpoon\u0100lr\u3888\u388Cef\xF4\u382Digh\xF4\u382Fi\u0180;hl\u3899\u389A\u389C\u43C5\xBB\u13FAon\xBB\u389Aparrows;\u61C8\u0180cit\u38B0\u38C4\u38C8\u026F\u38B6\0\0\u38C1rn\u0100;e\u38BC\u38BD\u631Dr\xBB\u38BDop;\u630Eng;\u416Fri;\u65F9cr;\uC000\u{1D4CA}\u0180dir\u38D9\u38DD\u38E2ot;\u62F0lde;\u4169i\u0100;f\u3730\u38E8\xBB\u1813\u0100am\u38EF\u38F2r\xF2\u38A8l\u803B\xFC\u40FCangle;\u69A7\u0780ABDacdeflnoprsz\u391C\u391F\u3929\u392D\u39B5\u39B8\u39BD\u39DF\u39E4\u39E8\u39F3\u39F9\u39FD\u3A01\u3A20r\xF2\u03F7ar\u0100;v\u3926\u3927\u6AE8;\u6AE9as\xE8\u03E1\u0100nr\u3932\u3937grt;\u699C\u0380eknprst\u34E3\u3946\u394B\u3952\u395D\u3964\u3996app\xE1\u2415othin\xE7\u1E96\u0180hir\u34EB\u2EC8\u3959op\xF4\u2FB5\u0100;h\u13B7\u3962\xEF\u318D\u0100iu\u3969\u396Dgm\xE1\u33B3\u0100bp\u3972\u3984setneq\u0100;q\u397D\u3980\uC000\u228A\uFE00;\uC000\u2ACB\uFE00setneq\u0100;q\u398F\u3992\uC000\u228B\uFE00;\uC000\u2ACC\uFE00\u0100hr\u399B\u399Fet\xE1\u369Ciangle\u0100lr\u39AA\u39AFeft\xBB\u0925ight\xBB\u1051y;\u4432ash\xBB\u1036\u0180elr\u39C4\u39D2\u39D7\u0180;be\u2DEA\u39CB\u39CFar;\u62BBq;\u625Alip;\u62EE\u0100bt\u39DC\u1468a\xF2\u1469r;\uC000\u{1D533}tr\xE9\u39AEsu\u0100bp\u39EF\u39F1\xBB\u0D1C\xBB\u0D59pf;\uC000\u{1D567}ro\xF0\u0EFBtr\xE9\u39B4\u0100cu\u3A06\u3A0Br;\uC000\u{1D4CB}\u0100bp\u3A10\u3A18n\u0100Ee\u3980\u3A16\xBB\u397En\u0100Ee\u3992\u3A1E\xBB\u3990igzag;\u699A\u0380cefoprs\u3A36\u3A3B\u3A56\u3A5B\u3A54\u3A61\u3A6Airc;\u4175\u0100di\u3A40\u3A51\u0100bg\u3A45\u3A49ar;\u6A5Fe\u0100;q\u15FA\u3A4F;\u6259erp;\u6118r;\uC000\u{1D534}pf;\uC000\u{1D568}\u0100;e\u1479\u3A66at\xE8\u1479cr;\uC000\u{1D4CC}\u0AE3\u178E\u3A87\0\u3A8B\0\u3A90\u3A9B\0\0\u3A9D\u3AA8\u3AAB\u3AAF\0\0\u3AC3\u3ACE\0\u3AD8\u17DC\u17DFtr\xE9\u17D1r;\uC000\u{1D535}\u0100Aa\u3A94\u3A97r\xF2\u03C3r\xF2\u09F6;\u43BE\u0100Aa\u3AA1\u3AA4r\xF2\u03B8r\xF2\u09EBa\xF0\u2713is;\u62FB\u0180dpt\u17A4\u3AB5\u3ABE\u0100fl\u3ABA\u17A9;\uC000\u{1D569}im\xE5\u17B2\u0100Aa\u3AC7\u3ACAr\xF2\u03CEr\xF2\u0A01\u0100cq\u3AD2\u17B8r;\uC000\u{1D4CD}\u0100pt\u17D6\u3ADCr\xE9\u17D4\u0400acefiosu\u3AF0\u3AFD\u3B08\u3B0C\u3B11\u3B15\u3B1B\u3B21c\u0100uy\u3AF6\u3AFBte\u803B\xFD\u40FD;\u444F\u0100iy\u3B02\u3B06rc;\u4177;\u444Bn\u803B\xA5\u40A5r;\uC000\u{1D536}cy;\u4457pf;\uC000\u{1D56A}cr;\uC000\u{1D4CE}\u0100cm\u3B26\u3B29y;\u444El\u803B\xFF\u40FF\u0500acdefhiosw\u3B42\u3B48\u3B54\u3B58\u3B64\u3B69\u3B6D\u3B74\u3B7A\u3B80cute;\u417A\u0100ay\u3B4D\u3B52ron;\u417E;\u4437ot;\u417C\u0100et\u3B5D\u3B61tr\xE6\u155Fa;\u43B6r;\uC000\u{1D537}cy;\u4436grarr;\u61DDpf;\uC000\u{1D56B}cr;\uC000\u{1D4CF}\u0100jn\u3B85\u3B87;\u600Dj;\u600C'.split("").map((c) => c.charCodeAt(0))
);

// node_modules/entities/lib/esm/generated/decode-data-xml.js
var decode_data_xml_default = new Uint16Array(
  // prettier-ignore
  "\u0200aglq	\x1B\u026D\0\0p;\u4026os;\u4027t;\u403Et;\u403Cuot;\u4022".split("").map((c) => c.charCodeAt(0))
);

// node_modules/entities/lib/esm/decode_codepoint.js
var _a;
var decodeMap = /* @__PURE__ */ new Map([
  [0, 65533],
  // C1 Unicode control character reference replacements
  [128, 8364],
  [130, 8218],
  [131, 402],
  [132, 8222],
  [133, 8230],
  [134, 8224],
  [135, 8225],
  [136, 710],
  [137, 8240],
  [138, 352],
  [139, 8249],
  [140, 338],
  [142, 381],
  [145, 8216],
  [146, 8217],
  [147, 8220],
  [148, 8221],
  [149, 8226],
  [150, 8211],
  [151, 8212],
  [152, 732],
  [153, 8482],
  [154, 353],
  [155, 8250],
  [156, 339],
  [158, 382],
  [159, 376]
]);
var fromCodePoint = (
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition, node/no-unsupported-features/es-builtins
  (_a = String.fromCodePoint) !== null && _a !== void 0 ? _a : function(codePoint) {
    let output = "";
    if (codePoint > 65535) {
      codePoint -= 65536;
      output += String.fromCharCode(codePoint >>> 10 & 1023 | 55296);
      codePoint = 56320 | codePoint & 1023;
    }
    output += String.fromCharCode(codePoint);
    return output;
  }
);
function replaceCodePoint(codePoint) {
  var _a2;
  if (codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111) {
    return 65533;
  }
  return (_a2 = decodeMap.get(codePoint)) !== null && _a2 !== void 0 ? _a2 : codePoint;
}

// node_modules/entities/lib/esm/decode.js
var CharCodes;
(function(CharCodes2) {
  CharCodes2[CharCodes2["NUM"] = 35] = "NUM";
  CharCodes2[CharCodes2["SEMI"] = 59] = "SEMI";
  CharCodes2[CharCodes2["EQUALS"] = 61] = "EQUALS";
  CharCodes2[CharCodes2["ZERO"] = 48] = "ZERO";
  CharCodes2[CharCodes2["NINE"] = 57] = "NINE";
  CharCodes2[CharCodes2["LOWER_A"] = 97] = "LOWER_A";
  CharCodes2[CharCodes2["LOWER_F"] = 102] = "LOWER_F";
  CharCodes2[CharCodes2["LOWER_X"] = 120] = "LOWER_X";
  CharCodes2[CharCodes2["LOWER_Z"] = 122] = "LOWER_Z";
  CharCodes2[CharCodes2["UPPER_A"] = 65] = "UPPER_A";
  CharCodes2[CharCodes2["UPPER_F"] = 70] = "UPPER_F";
  CharCodes2[CharCodes2["UPPER_Z"] = 90] = "UPPER_Z";
})(CharCodes || (CharCodes = {}));
var TO_LOWER_BIT = 32;
var BinTrieFlags;
(function(BinTrieFlags2) {
  BinTrieFlags2[BinTrieFlags2["VALUE_LENGTH"] = 49152] = "VALUE_LENGTH";
  BinTrieFlags2[BinTrieFlags2["BRANCH_LENGTH"] = 16256] = "BRANCH_LENGTH";
  BinTrieFlags2[BinTrieFlags2["JUMP_TABLE"] = 127] = "JUMP_TABLE";
})(BinTrieFlags || (BinTrieFlags = {}));
function isNumber(code2) {
  return code2 >= CharCodes.ZERO && code2 <= CharCodes.NINE;
}
function isHexadecimalCharacter(code2) {
  return code2 >= CharCodes.UPPER_A && code2 <= CharCodes.UPPER_F || code2 >= CharCodes.LOWER_A && code2 <= CharCodes.LOWER_F;
}
function isAsciiAlphaNumeric(code2) {
  return code2 >= CharCodes.UPPER_A && code2 <= CharCodes.UPPER_Z || code2 >= CharCodes.LOWER_A && code2 <= CharCodes.LOWER_Z || isNumber(code2);
}
function isEntityInAttributeInvalidEnd(code2) {
  return code2 === CharCodes.EQUALS || isAsciiAlphaNumeric(code2);
}
var EntityDecoderState;
(function(EntityDecoderState2) {
  EntityDecoderState2[EntityDecoderState2["EntityStart"] = 0] = "EntityStart";
  EntityDecoderState2[EntityDecoderState2["NumericStart"] = 1] = "NumericStart";
  EntityDecoderState2[EntityDecoderState2["NumericDecimal"] = 2] = "NumericDecimal";
  EntityDecoderState2[EntityDecoderState2["NumericHex"] = 3] = "NumericHex";
  EntityDecoderState2[EntityDecoderState2["NamedEntity"] = 4] = "NamedEntity";
})(EntityDecoderState || (EntityDecoderState = {}));
var DecodingMode;
(function(DecodingMode2) {
  DecodingMode2[DecodingMode2["Legacy"] = 0] = "Legacy";
  DecodingMode2[DecodingMode2["Strict"] = 1] = "Strict";
  DecodingMode2[DecodingMode2["Attribute"] = 2] = "Attribute";
})(DecodingMode || (DecodingMode = {}));
var EntityDecoder = class {
  constructor(decodeTree, emitCodePoint, errors) {
    this.decodeTree = decodeTree;
    this.emitCodePoint = emitCodePoint;
    this.errors = errors;
    this.state = EntityDecoderState.EntityStart;
    this.consumed = 1;
    this.result = 0;
    this.treeIndex = 0;
    this.excess = 1;
    this.decodeMode = DecodingMode.Strict;
  }
  /** Resets the instance to make it reusable. */
  startEntity(decodeMode) {
    this.decodeMode = decodeMode;
    this.state = EntityDecoderState.EntityStart;
    this.result = 0;
    this.treeIndex = 0;
    this.excess = 1;
    this.consumed = 1;
  }
  /**
   * Write an entity to the decoder. This can be called multiple times with partial entities.
   * If the entity is incomplete, the decoder will return -1.
   *
   * Mirrors the implementation of `getDecoder`, but with the ability to stop decoding if the
   * entity is incomplete, and resume when the next string is written.
   *
   * @param string The string containing the entity (or a continuation of the entity).
   * @param offset The offset at which the entity begins. Should be 0 if this is not the first call.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  write(str, offset) {
    switch (this.state) {
      case EntityDecoderState.EntityStart: {
        if (str.charCodeAt(offset) === CharCodes.NUM) {
          this.state = EntityDecoderState.NumericStart;
          this.consumed += 1;
          return this.stateNumericStart(str, offset + 1);
        }
        this.state = EntityDecoderState.NamedEntity;
        return this.stateNamedEntity(str, offset);
      }
      case EntityDecoderState.NumericStart: {
        return this.stateNumericStart(str, offset);
      }
      case EntityDecoderState.NumericDecimal: {
        return this.stateNumericDecimal(str, offset);
      }
      case EntityDecoderState.NumericHex: {
        return this.stateNumericHex(str, offset);
      }
      case EntityDecoderState.NamedEntity: {
        return this.stateNamedEntity(str, offset);
      }
    }
  }
  /**
   * Switches between the numeric decimal and hexadecimal states.
   *
   * Equivalent to the `Numeric character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericStart(str, offset) {
    if (offset >= str.length) {
      return -1;
    }
    if ((str.charCodeAt(offset) | TO_LOWER_BIT) === CharCodes.LOWER_X) {
      this.state = EntityDecoderState.NumericHex;
      this.consumed += 1;
      return this.stateNumericHex(str, offset + 1);
    }
    this.state = EntityDecoderState.NumericDecimal;
    return this.stateNumericDecimal(str, offset);
  }
  addToNumericResult(str, start, end, base) {
    if (start !== end) {
      const digitCount = end - start;
      this.result = this.result * Math.pow(base, digitCount) + parseInt(str.substr(start, digitCount), base);
      this.consumed += digitCount;
    }
  }
  /**
   * Parses a hexadecimal numeric entity.
   *
   * Equivalent to the `Hexademical character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericHex(str, offset) {
    const startIdx = offset;
    while (offset < str.length) {
      const char = str.charCodeAt(offset);
      if (isNumber(char) || isHexadecimalCharacter(char)) {
        offset += 1;
      } else {
        this.addToNumericResult(str, startIdx, offset, 16);
        return this.emitNumericEntity(char, 3);
      }
    }
    this.addToNumericResult(str, startIdx, offset, 16);
    return -1;
  }
  /**
   * Parses a decimal numeric entity.
   *
   * Equivalent to the `Decimal character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericDecimal(str, offset) {
    const startIdx = offset;
    while (offset < str.length) {
      const char = str.charCodeAt(offset);
      if (isNumber(char)) {
        offset += 1;
      } else {
        this.addToNumericResult(str, startIdx, offset, 10);
        return this.emitNumericEntity(char, 2);
      }
    }
    this.addToNumericResult(str, startIdx, offset, 10);
    return -1;
  }
  /**
   * Validate and emit a numeric entity.
   *
   * Implements the logic from the `Hexademical character reference start
   * state` and `Numeric character reference end state` in the HTML spec.
   *
   * @param lastCp The last code point of the entity. Used to see if the
   *               entity was terminated with a semicolon.
   * @param expectedLength The minimum number of characters that should be
   *                       consumed. Used to validate that at least one digit
   *                       was consumed.
   * @returns The number of characters that were consumed.
   */
  emitNumericEntity(lastCp, expectedLength) {
    var _a2;
    if (this.consumed <= expectedLength) {
      (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.absenceOfDigitsInNumericCharacterReference(this.consumed);
      return 0;
    }
    if (lastCp === CharCodes.SEMI) {
      this.consumed += 1;
    } else if (this.decodeMode === DecodingMode.Strict) {
      return 0;
    }
    this.emitCodePoint(replaceCodePoint(this.result), this.consumed);
    if (this.errors) {
      if (lastCp !== CharCodes.SEMI) {
        this.errors.missingSemicolonAfterCharacterReference();
      }
      this.errors.validateNumericCharacterReference(this.result);
    }
    return this.consumed;
  }
  /**
   * Parses a named entity.
   *
   * Equivalent to the `Named character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNamedEntity(str, offset) {
    const { decodeTree } = this;
    let current = decodeTree[this.treeIndex];
    let valueLength = (current & BinTrieFlags.VALUE_LENGTH) >> 14;
    for (; offset < str.length; offset++, this.excess++) {
      const char = str.charCodeAt(offset);
      this.treeIndex = determineBranch(decodeTree, current, this.treeIndex + Math.max(1, valueLength), char);
      if (this.treeIndex < 0) {
        return this.result === 0 || // If we are parsing an attribute
        this.decodeMode === DecodingMode.Attribute && // We shouldn't have consumed any characters after the entity,
        (valueLength === 0 || // And there should be no invalid characters.
        isEntityInAttributeInvalidEnd(char)) ? 0 : this.emitNotTerminatedNamedEntity();
      }
      current = decodeTree[this.treeIndex];
      valueLength = (current & BinTrieFlags.VALUE_LENGTH) >> 14;
      if (valueLength !== 0) {
        if (char === CharCodes.SEMI) {
          return this.emitNamedEntityData(this.treeIndex, valueLength, this.consumed + this.excess);
        }
        if (this.decodeMode !== DecodingMode.Strict) {
          this.result = this.treeIndex;
          this.consumed += this.excess;
          this.excess = 0;
        }
      }
    }
    return -1;
  }
  /**
   * Emit a named entity that was not terminated with a semicolon.
   *
   * @returns The number of characters consumed.
   */
  emitNotTerminatedNamedEntity() {
    var _a2;
    const { result, decodeTree } = this;
    const valueLength = (decodeTree[result] & BinTrieFlags.VALUE_LENGTH) >> 14;
    this.emitNamedEntityData(result, valueLength, this.consumed);
    (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.missingSemicolonAfterCharacterReference();
    return this.consumed;
  }
  /**
   * Emit a named entity.
   *
   * @param result The index of the entity in the decode tree.
   * @param valueLength The number of bytes in the entity.
   * @param consumed The number of characters consumed.
   *
   * @returns The number of characters consumed.
   */
  emitNamedEntityData(result, valueLength, consumed) {
    const { decodeTree } = this;
    this.emitCodePoint(valueLength === 1 ? decodeTree[result] & ~BinTrieFlags.VALUE_LENGTH : decodeTree[result + 1], consumed);
    if (valueLength === 3) {
      this.emitCodePoint(decodeTree[result + 2], consumed);
    }
    return consumed;
  }
  /**
   * Signal to the parser that the end of the input was reached.
   *
   * Remaining data will be emitted and relevant errors will be produced.
   *
   * @returns The number of characters consumed.
   */
  end() {
    var _a2;
    switch (this.state) {
      case EntityDecoderState.NamedEntity: {
        return this.result !== 0 && (this.decodeMode !== DecodingMode.Attribute || this.result === this.treeIndex) ? this.emitNotTerminatedNamedEntity() : 0;
      }
      // Otherwise, emit a numeric entity if we have one.
      case EntityDecoderState.NumericDecimal: {
        return this.emitNumericEntity(0, 2);
      }
      case EntityDecoderState.NumericHex: {
        return this.emitNumericEntity(0, 3);
      }
      case EntityDecoderState.NumericStart: {
        (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.absenceOfDigitsInNumericCharacterReference(this.consumed);
        return 0;
      }
      case EntityDecoderState.EntityStart: {
        return 0;
      }
    }
  }
};
function getDecoder(decodeTree) {
  let ret = "";
  const decoder = new EntityDecoder(decodeTree, (str) => ret += fromCodePoint(str));
  return function decodeWithTrie(str, decodeMode) {
    let lastIndex = 0;
    let offset = 0;
    while ((offset = str.indexOf("&", offset)) >= 0) {
      ret += str.slice(lastIndex, offset);
      decoder.startEntity(decodeMode);
      const len = decoder.write(
        str,
        // Skip the "&"
        offset + 1
      );
      if (len < 0) {
        lastIndex = offset + decoder.end();
        break;
      }
      lastIndex = offset + len;
      offset = len === 0 ? lastIndex + 1 : lastIndex;
    }
    const result = ret + str.slice(lastIndex);
    ret = "";
    return result;
  };
}
function determineBranch(decodeTree, current, nodeIdx, char) {
  const branchCount = (current & BinTrieFlags.BRANCH_LENGTH) >> 7;
  const jumpOffset = current & BinTrieFlags.JUMP_TABLE;
  if (branchCount === 0) {
    return jumpOffset !== 0 && char === jumpOffset ? nodeIdx : -1;
  }
  if (jumpOffset) {
    const value = char - jumpOffset;
    return value < 0 || value >= branchCount ? -1 : decodeTree[nodeIdx + value] - 1;
  }
  let lo = nodeIdx;
  let hi = lo + branchCount - 1;
  while (lo <= hi) {
    const mid = lo + hi >>> 1;
    const midVal = decodeTree[mid];
    if (midVal < char) {
      lo = mid + 1;
    } else if (midVal > char) {
      hi = mid - 1;
    } else {
      return decodeTree[mid + branchCount];
    }
  }
  return -1;
}
var htmlDecoder = getDecoder(decode_data_html_default);
var xmlDecoder = getDecoder(decode_data_xml_default);
function decodeHTML(str, mode = DecodingMode.Legacy) {
  return htmlDecoder(str, mode);
}
function decodeHTMLStrict(str) {
  return htmlDecoder(str, DecodingMode.Strict);
}

// node_modules/entities/lib/esm/generated/encode-html.js
function restoreDiff(arr) {
  for (let i = 1; i < arr.length; i++) {
    arr[i][0] += arr[i - 1][0] + 1;
  }
  return arr;
}
var encode_html_default = new Map(/* @__PURE__ */ restoreDiff([[9, "&Tab;"], [0, "&NewLine;"], [22, "&excl;"], [0, "&quot;"], [0, "&num;"], [0, "&dollar;"], [0, "&percnt;"], [0, "&amp;"], [0, "&apos;"], [0, "&lpar;"], [0, "&rpar;"], [0, "&ast;"], [0, "&plus;"], [0, "&comma;"], [1, "&period;"], [0, "&sol;"], [10, "&colon;"], [0, "&semi;"], [0, { v: "&lt;", n: 8402, o: "&nvlt;" }], [0, { v: "&equals;", n: 8421, o: "&bne;" }], [0, { v: "&gt;", n: 8402, o: "&nvgt;" }], [0, "&quest;"], [0, "&commat;"], [26, "&lbrack;"], [0, "&bsol;"], [0, "&rbrack;"], [0, "&Hat;"], [0, "&lowbar;"], [0, "&DiacriticalGrave;"], [5, { n: 106, o: "&fjlig;" }], [20, "&lbrace;"], [0, "&verbar;"], [0, "&rbrace;"], [34, "&nbsp;"], [0, "&iexcl;"], [0, "&cent;"], [0, "&pound;"], [0, "&curren;"], [0, "&yen;"], [0, "&brvbar;"], [0, "&sect;"], [0, "&die;"], [0, "&copy;"], [0, "&ordf;"], [0, "&laquo;"], [0, "&not;"], [0, "&shy;"], [0, "&circledR;"], [0, "&macr;"], [0, "&deg;"], [0, "&PlusMinus;"], [0, "&sup2;"], [0, "&sup3;"], [0, "&acute;"], [0, "&micro;"], [0, "&para;"], [0, "&centerdot;"], [0, "&cedil;"], [0, "&sup1;"], [0, "&ordm;"], [0, "&raquo;"], [0, "&frac14;"], [0, "&frac12;"], [0, "&frac34;"], [0, "&iquest;"], [0, "&Agrave;"], [0, "&Aacute;"], [0, "&Acirc;"], [0, "&Atilde;"], [0, "&Auml;"], [0, "&angst;"], [0, "&AElig;"], [0, "&Ccedil;"], [0, "&Egrave;"], [0, "&Eacute;"], [0, "&Ecirc;"], [0, "&Euml;"], [0, "&Igrave;"], [0, "&Iacute;"], [0, "&Icirc;"], [0, "&Iuml;"], [0, "&ETH;"], [0, "&Ntilde;"], [0, "&Ograve;"], [0, "&Oacute;"], [0, "&Ocirc;"], [0, "&Otilde;"], [0, "&Ouml;"], [0, "&times;"], [0, "&Oslash;"], [0, "&Ugrave;"], [0, "&Uacute;"], [0, "&Ucirc;"], [0, "&Uuml;"], [0, "&Yacute;"], [0, "&THORN;"], [0, "&szlig;"], [0, "&agrave;"], [0, "&aacute;"], [0, "&acirc;"], [0, "&atilde;"], [0, "&auml;"], [0, "&aring;"], [0, "&aelig;"], [0, "&ccedil;"], [0, "&egrave;"], [0, "&eacute;"], [0, "&ecirc;"], [0, "&euml;"], [0, "&igrave;"], [0, "&iacute;"], [0, "&icirc;"], [0, "&iuml;"], [0, "&eth;"], [0, "&ntilde;"], [0, "&ograve;"], [0, "&oacute;"], [0, "&ocirc;"], [0, "&otilde;"], [0, "&ouml;"], [0, "&div;"], [0, "&oslash;"], [0, "&ugrave;"], [0, "&uacute;"], [0, "&ucirc;"], [0, "&uuml;"], [0, "&yacute;"], [0, "&thorn;"], [0, "&yuml;"], [0, "&Amacr;"], [0, "&amacr;"], [0, "&Abreve;"], [0, "&abreve;"], [0, "&Aogon;"], [0, "&aogon;"], [0, "&Cacute;"], [0, "&cacute;"], [0, "&Ccirc;"], [0, "&ccirc;"], [0, "&Cdot;"], [0, "&cdot;"], [0, "&Ccaron;"], [0, "&ccaron;"], [0, "&Dcaron;"], [0, "&dcaron;"], [0, "&Dstrok;"], [0, "&dstrok;"], [0, "&Emacr;"], [0, "&emacr;"], [2, "&Edot;"], [0, "&edot;"], [0, "&Eogon;"], [0, "&eogon;"], [0, "&Ecaron;"], [0, "&ecaron;"], [0, "&Gcirc;"], [0, "&gcirc;"], [0, "&Gbreve;"], [0, "&gbreve;"], [0, "&Gdot;"], [0, "&gdot;"], [0, "&Gcedil;"], [1, "&Hcirc;"], [0, "&hcirc;"], [0, "&Hstrok;"], [0, "&hstrok;"], [0, "&Itilde;"], [0, "&itilde;"], [0, "&Imacr;"], [0, "&imacr;"], [2, "&Iogon;"], [0, "&iogon;"], [0, "&Idot;"], [0, "&imath;"], [0, "&IJlig;"], [0, "&ijlig;"], [0, "&Jcirc;"], [0, "&jcirc;"], [0, "&Kcedil;"], [0, "&kcedil;"], [0, "&kgreen;"], [0, "&Lacute;"], [0, "&lacute;"], [0, "&Lcedil;"], [0, "&lcedil;"], [0, "&Lcaron;"], [0, "&lcaron;"], [0, "&Lmidot;"], [0, "&lmidot;"], [0, "&Lstrok;"], [0, "&lstrok;"], [0, "&Nacute;"], [0, "&nacute;"], [0, "&Ncedil;"], [0, "&ncedil;"], [0, "&Ncaron;"], [0, "&ncaron;"], [0, "&napos;"], [0, "&ENG;"], [0, "&eng;"], [0, "&Omacr;"], [0, "&omacr;"], [2, "&Odblac;"], [0, "&odblac;"], [0, "&OElig;"], [0, "&oelig;"], [0, "&Racute;"], [0, "&racute;"], [0, "&Rcedil;"], [0, "&rcedil;"], [0, "&Rcaron;"], [0, "&rcaron;"], [0, "&Sacute;"], [0, "&sacute;"], [0, "&Scirc;"], [0, "&scirc;"], [0, "&Scedil;"], [0, "&scedil;"], [0, "&Scaron;"], [0, "&scaron;"], [0, "&Tcedil;"], [0, "&tcedil;"], [0, "&Tcaron;"], [0, "&tcaron;"], [0, "&Tstrok;"], [0, "&tstrok;"], [0, "&Utilde;"], [0, "&utilde;"], [0, "&Umacr;"], [0, "&umacr;"], [0, "&Ubreve;"], [0, "&ubreve;"], [0, "&Uring;"], [0, "&uring;"], [0, "&Udblac;"], [0, "&udblac;"], [0, "&Uogon;"], [0, "&uogon;"], [0, "&Wcirc;"], [0, "&wcirc;"], [0, "&Ycirc;"], [0, "&ycirc;"], [0, "&Yuml;"], [0, "&Zacute;"], [0, "&zacute;"], [0, "&Zdot;"], [0, "&zdot;"], [0, "&Zcaron;"], [0, "&zcaron;"], [19, "&fnof;"], [34, "&imped;"], [63, "&gacute;"], [65, "&jmath;"], [142, "&circ;"], [0, "&caron;"], [16, "&breve;"], [0, "&DiacriticalDot;"], [0, "&ring;"], [0, "&ogon;"], [0, "&DiacriticalTilde;"], [0, "&dblac;"], [51, "&DownBreve;"], [127, "&Alpha;"], [0, "&Beta;"], [0, "&Gamma;"], [0, "&Delta;"], [0, "&Epsilon;"], [0, "&Zeta;"], [0, "&Eta;"], [0, "&Theta;"], [0, "&Iota;"], [0, "&Kappa;"], [0, "&Lambda;"], [0, "&Mu;"], [0, "&Nu;"], [0, "&Xi;"], [0, "&Omicron;"], [0, "&Pi;"], [0, "&Rho;"], [1, "&Sigma;"], [0, "&Tau;"], [0, "&Upsilon;"], [0, "&Phi;"], [0, "&Chi;"], [0, "&Psi;"], [0, "&ohm;"], [7, "&alpha;"], [0, "&beta;"], [0, "&gamma;"], [0, "&delta;"], [0, "&epsi;"], [0, "&zeta;"], [0, "&eta;"], [0, "&theta;"], [0, "&iota;"], [0, "&kappa;"], [0, "&lambda;"], [0, "&mu;"], [0, "&nu;"], [0, "&xi;"], [0, "&omicron;"], [0, "&pi;"], [0, "&rho;"], [0, "&sigmaf;"], [0, "&sigma;"], [0, "&tau;"], [0, "&upsi;"], [0, "&phi;"], [0, "&chi;"], [0, "&psi;"], [0, "&omega;"], [7, "&thetasym;"], [0, "&Upsi;"], [2, "&phiv;"], [0, "&piv;"], [5, "&Gammad;"], [0, "&digamma;"], [18, "&kappav;"], [0, "&rhov;"], [3, "&epsiv;"], [0, "&backepsilon;"], [10, "&IOcy;"], [0, "&DJcy;"], [0, "&GJcy;"], [0, "&Jukcy;"], [0, "&DScy;"], [0, "&Iukcy;"], [0, "&YIcy;"], [0, "&Jsercy;"], [0, "&LJcy;"], [0, "&NJcy;"], [0, "&TSHcy;"], [0, "&KJcy;"], [1, "&Ubrcy;"], [0, "&DZcy;"], [0, "&Acy;"], [0, "&Bcy;"], [0, "&Vcy;"], [0, "&Gcy;"], [0, "&Dcy;"], [0, "&IEcy;"], [0, "&ZHcy;"], [0, "&Zcy;"], [0, "&Icy;"], [0, "&Jcy;"], [0, "&Kcy;"], [0, "&Lcy;"], [0, "&Mcy;"], [0, "&Ncy;"], [0, "&Ocy;"], [0, "&Pcy;"], [0, "&Rcy;"], [0, "&Scy;"], [0, "&Tcy;"], [0, "&Ucy;"], [0, "&Fcy;"], [0, "&KHcy;"], [0, "&TScy;"], [0, "&CHcy;"], [0, "&SHcy;"], [0, "&SHCHcy;"], [0, "&HARDcy;"], [0, "&Ycy;"], [0, "&SOFTcy;"], [0, "&Ecy;"], [0, "&YUcy;"], [0, "&YAcy;"], [0, "&acy;"], [0, "&bcy;"], [0, "&vcy;"], [0, "&gcy;"], [0, "&dcy;"], [0, "&iecy;"], [0, "&zhcy;"], [0, "&zcy;"], [0, "&icy;"], [0, "&jcy;"], [0, "&kcy;"], [0, "&lcy;"], [0, "&mcy;"], [0, "&ncy;"], [0, "&ocy;"], [0, "&pcy;"], [0, "&rcy;"], [0, "&scy;"], [0, "&tcy;"], [0, "&ucy;"], [0, "&fcy;"], [0, "&khcy;"], [0, "&tscy;"], [0, "&chcy;"], [0, "&shcy;"], [0, "&shchcy;"], [0, "&hardcy;"], [0, "&ycy;"], [0, "&softcy;"], [0, "&ecy;"], [0, "&yucy;"], [0, "&yacy;"], [1, "&iocy;"], [0, "&djcy;"], [0, "&gjcy;"], [0, "&jukcy;"], [0, "&dscy;"], [0, "&iukcy;"], [0, "&yicy;"], [0, "&jsercy;"], [0, "&ljcy;"], [0, "&njcy;"], [0, "&tshcy;"], [0, "&kjcy;"], [1, "&ubrcy;"], [0, "&dzcy;"], [7074, "&ensp;"], [0, "&emsp;"], [0, "&emsp13;"], [0, "&emsp14;"], [1, "&numsp;"], [0, "&puncsp;"], [0, "&ThinSpace;"], [0, "&hairsp;"], [0, "&NegativeMediumSpace;"], [0, "&zwnj;"], [0, "&zwj;"], [0, "&lrm;"], [0, "&rlm;"], [0, "&dash;"], [2, "&ndash;"], [0, "&mdash;"], [0, "&horbar;"], [0, "&Verbar;"], [1, "&lsquo;"], [0, "&CloseCurlyQuote;"], [0, "&lsquor;"], [1, "&ldquo;"], [0, "&CloseCurlyDoubleQuote;"], [0, "&bdquo;"], [1, "&dagger;"], [0, "&Dagger;"], [0, "&bull;"], [2, "&nldr;"], [0, "&hellip;"], [9, "&permil;"], [0, "&pertenk;"], [0, "&prime;"], [0, "&Prime;"], [0, "&tprime;"], [0, "&backprime;"], [3, "&lsaquo;"], [0, "&rsaquo;"], [3, "&oline;"], [2, "&caret;"], [1, "&hybull;"], [0, "&frasl;"], [10, "&bsemi;"], [7, "&qprime;"], [7, { v: "&MediumSpace;", n: 8202, o: "&ThickSpace;" }], [0, "&NoBreak;"], [0, "&af;"], [0, "&InvisibleTimes;"], [0, "&ic;"], [72, "&euro;"], [46, "&tdot;"], [0, "&DotDot;"], [37, "&complexes;"], [2, "&incare;"], [4, "&gscr;"], [0, "&hamilt;"], [0, "&Hfr;"], [0, "&Hopf;"], [0, "&planckh;"], [0, "&hbar;"], [0, "&imagline;"], [0, "&Ifr;"], [0, "&lagran;"], [0, "&ell;"], [1, "&naturals;"], [0, "&numero;"], [0, "&copysr;"], [0, "&weierp;"], [0, "&Popf;"], [0, "&Qopf;"], [0, "&realine;"], [0, "&real;"], [0, "&reals;"], [0, "&rx;"], [3, "&trade;"], [1, "&integers;"], [2, "&mho;"], [0, "&zeetrf;"], [0, "&iiota;"], [2, "&bernou;"], [0, "&Cayleys;"], [1, "&escr;"], [0, "&Escr;"], [0, "&Fouriertrf;"], [1, "&Mellintrf;"], [0, "&order;"], [0, "&alefsym;"], [0, "&beth;"], [0, "&gimel;"], [0, "&daleth;"], [12, "&CapitalDifferentialD;"], [0, "&dd;"], [0, "&ee;"], [0, "&ii;"], [10, "&frac13;"], [0, "&frac23;"], [0, "&frac15;"], [0, "&frac25;"], [0, "&frac35;"], [0, "&frac45;"], [0, "&frac16;"], [0, "&frac56;"], [0, "&frac18;"], [0, "&frac38;"], [0, "&frac58;"], [0, "&frac78;"], [49, "&larr;"], [0, "&ShortUpArrow;"], [0, "&rarr;"], [0, "&darr;"], [0, "&harr;"], [0, "&updownarrow;"], [0, "&nwarr;"], [0, "&nearr;"], [0, "&LowerRightArrow;"], [0, "&LowerLeftArrow;"], [0, "&nlarr;"], [0, "&nrarr;"], [1, { v: "&rarrw;", n: 824, o: "&nrarrw;" }], [0, "&Larr;"], [0, "&Uarr;"], [0, "&Rarr;"], [0, "&Darr;"], [0, "&larrtl;"], [0, "&rarrtl;"], [0, "&LeftTeeArrow;"], [0, "&mapstoup;"], [0, "&map;"], [0, "&DownTeeArrow;"], [1, "&hookleftarrow;"], [0, "&hookrightarrow;"], [0, "&larrlp;"], [0, "&looparrowright;"], [0, "&harrw;"], [0, "&nharr;"], [1, "&lsh;"], [0, "&rsh;"], [0, "&ldsh;"], [0, "&rdsh;"], [1, "&crarr;"], [0, "&cularr;"], [0, "&curarr;"], [2, "&circlearrowleft;"], [0, "&circlearrowright;"], [0, "&leftharpoonup;"], [0, "&DownLeftVector;"], [0, "&RightUpVector;"], [0, "&LeftUpVector;"], [0, "&rharu;"], [0, "&DownRightVector;"], [0, "&dharr;"], [0, "&dharl;"], [0, "&RightArrowLeftArrow;"], [0, "&udarr;"], [0, "&LeftArrowRightArrow;"], [0, "&leftleftarrows;"], [0, "&upuparrows;"], [0, "&rightrightarrows;"], [0, "&ddarr;"], [0, "&leftrightharpoons;"], [0, "&Equilibrium;"], [0, "&nlArr;"], [0, "&nhArr;"], [0, "&nrArr;"], [0, "&DoubleLeftArrow;"], [0, "&DoubleUpArrow;"], [0, "&DoubleRightArrow;"], [0, "&dArr;"], [0, "&DoubleLeftRightArrow;"], [0, "&DoubleUpDownArrow;"], [0, "&nwArr;"], [0, "&neArr;"], [0, "&seArr;"], [0, "&swArr;"], [0, "&lAarr;"], [0, "&rAarr;"], [1, "&zigrarr;"], [6, "&larrb;"], [0, "&rarrb;"], [15, "&DownArrowUpArrow;"], [7, "&loarr;"], [0, "&roarr;"], [0, "&hoarr;"], [0, "&forall;"], [0, "&comp;"], [0, { v: "&part;", n: 824, o: "&npart;" }], [0, "&exist;"], [0, "&nexist;"], [0, "&empty;"], [1, "&Del;"], [0, "&Element;"], [0, "&NotElement;"], [1, "&ni;"], [0, "&notni;"], [2, "&prod;"], [0, "&coprod;"], [0, "&sum;"], [0, "&minus;"], [0, "&MinusPlus;"], [0, "&dotplus;"], [1, "&Backslash;"], [0, "&lowast;"], [0, "&compfn;"], [1, "&radic;"], [2, "&prop;"], [0, "&infin;"], [0, "&angrt;"], [0, { v: "&ang;", n: 8402, o: "&nang;" }], [0, "&angmsd;"], [0, "&angsph;"], [0, "&mid;"], [0, "&nmid;"], [0, "&DoubleVerticalBar;"], [0, "&NotDoubleVerticalBar;"], [0, "&and;"], [0, "&or;"], [0, { v: "&cap;", n: 65024, o: "&caps;" }], [0, { v: "&cup;", n: 65024, o: "&cups;" }], [0, "&int;"], [0, "&Int;"], [0, "&iiint;"], [0, "&conint;"], [0, "&Conint;"], [0, "&Cconint;"], [0, "&cwint;"], [0, "&ClockwiseContourIntegral;"], [0, "&awconint;"], [0, "&there4;"], [0, "&becaus;"], [0, "&ratio;"], [0, "&Colon;"], [0, "&dotminus;"], [1, "&mDDot;"], [0, "&homtht;"], [0, { v: "&sim;", n: 8402, o: "&nvsim;" }], [0, { v: "&backsim;", n: 817, o: "&race;" }], [0, { v: "&ac;", n: 819, o: "&acE;" }], [0, "&acd;"], [0, "&VerticalTilde;"], [0, "&NotTilde;"], [0, { v: "&eqsim;", n: 824, o: "&nesim;" }], [0, "&sime;"], [0, "&NotTildeEqual;"], [0, "&cong;"], [0, "&simne;"], [0, "&ncong;"], [0, "&ap;"], [0, "&nap;"], [0, "&ape;"], [0, { v: "&apid;", n: 824, o: "&napid;" }], [0, "&backcong;"], [0, { v: "&asympeq;", n: 8402, o: "&nvap;" }], [0, { v: "&bump;", n: 824, o: "&nbump;" }], [0, { v: "&bumpe;", n: 824, o: "&nbumpe;" }], [0, { v: "&doteq;", n: 824, o: "&nedot;" }], [0, "&doteqdot;"], [0, "&efDot;"], [0, "&erDot;"], [0, "&Assign;"], [0, "&ecolon;"], [0, "&ecir;"], [0, "&circeq;"], [1, "&wedgeq;"], [0, "&veeeq;"], [1, "&triangleq;"], [2, "&equest;"], [0, "&ne;"], [0, { v: "&Congruent;", n: 8421, o: "&bnequiv;" }], [0, "&nequiv;"], [1, { v: "&le;", n: 8402, o: "&nvle;" }], [0, { v: "&ge;", n: 8402, o: "&nvge;" }], [0, { v: "&lE;", n: 824, o: "&nlE;" }], [0, { v: "&gE;", n: 824, o: "&ngE;" }], [0, { v: "&lnE;", n: 65024, o: "&lvertneqq;" }], [0, { v: "&gnE;", n: 65024, o: "&gvertneqq;" }], [0, { v: "&ll;", n: new Map(/* @__PURE__ */ restoreDiff([[824, "&nLtv;"], [7577, "&nLt;"]])) }], [0, { v: "&gg;", n: new Map(/* @__PURE__ */ restoreDiff([[824, "&nGtv;"], [7577, "&nGt;"]])) }], [0, "&between;"], [0, "&NotCupCap;"], [0, "&nless;"], [0, "&ngt;"], [0, "&nle;"], [0, "&nge;"], [0, "&lesssim;"], [0, "&GreaterTilde;"], [0, "&nlsim;"], [0, "&ngsim;"], [0, "&LessGreater;"], [0, "&gl;"], [0, "&NotLessGreater;"], [0, "&NotGreaterLess;"], [0, "&pr;"], [0, "&sc;"], [0, "&prcue;"], [0, "&sccue;"], [0, "&PrecedesTilde;"], [0, { v: "&scsim;", n: 824, o: "&NotSucceedsTilde;" }], [0, "&NotPrecedes;"], [0, "&NotSucceeds;"], [0, { v: "&sub;", n: 8402, o: "&NotSubset;" }], [0, { v: "&sup;", n: 8402, o: "&NotSuperset;" }], [0, "&nsub;"], [0, "&nsup;"], [0, "&sube;"], [0, "&supe;"], [0, "&NotSubsetEqual;"], [0, "&NotSupersetEqual;"], [0, { v: "&subne;", n: 65024, o: "&varsubsetneq;" }], [0, { v: "&supne;", n: 65024, o: "&varsupsetneq;" }], [1, "&cupdot;"], [0, "&UnionPlus;"], [0, { v: "&sqsub;", n: 824, o: "&NotSquareSubset;" }], [0, { v: "&sqsup;", n: 824, o: "&NotSquareSuperset;" }], [0, "&sqsube;"], [0, "&sqsupe;"], [0, { v: "&sqcap;", n: 65024, o: "&sqcaps;" }], [0, { v: "&sqcup;", n: 65024, o: "&sqcups;" }], [0, "&CirclePlus;"], [0, "&CircleMinus;"], [0, "&CircleTimes;"], [0, "&osol;"], [0, "&CircleDot;"], [0, "&circledcirc;"], [0, "&circledast;"], [1, "&circleddash;"], [0, "&boxplus;"], [0, "&boxminus;"], [0, "&boxtimes;"], [0, "&dotsquare;"], [0, "&RightTee;"], [0, "&dashv;"], [0, "&DownTee;"], [0, "&bot;"], [1, "&models;"], [0, "&DoubleRightTee;"], [0, "&Vdash;"], [0, "&Vvdash;"], [0, "&VDash;"], [0, "&nvdash;"], [0, "&nvDash;"], [0, "&nVdash;"], [0, "&nVDash;"], [0, "&prurel;"], [1, "&LeftTriangle;"], [0, "&RightTriangle;"], [0, { v: "&LeftTriangleEqual;", n: 8402, o: "&nvltrie;" }], [0, { v: "&RightTriangleEqual;", n: 8402, o: "&nvrtrie;" }], [0, "&origof;"], [0, "&imof;"], [0, "&multimap;"], [0, "&hercon;"], [0, "&intcal;"], [0, "&veebar;"], [1, "&barvee;"], [0, "&angrtvb;"], [0, "&lrtri;"], [0, "&bigwedge;"], [0, "&bigvee;"], [0, "&bigcap;"], [0, "&bigcup;"], [0, "&diam;"], [0, "&sdot;"], [0, "&sstarf;"], [0, "&divideontimes;"], [0, "&bowtie;"], [0, "&ltimes;"], [0, "&rtimes;"], [0, "&leftthreetimes;"], [0, "&rightthreetimes;"], [0, "&backsimeq;"], [0, "&curlyvee;"], [0, "&curlywedge;"], [0, "&Sub;"], [0, "&Sup;"], [0, "&Cap;"], [0, "&Cup;"], [0, "&fork;"], [0, "&epar;"], [0, "&lessdot;"], [0, "&gtdot;"], [0, { v: "&Ll;", n: 824, o: "&nLl;" }], [0, { v: "&Gg;", n: 824, o: "&nGg;" }], [0, { v: "&leg;", n: 65024, o: "&lesg;" }], [0, { v: "&gel;", n: 65024, o: "&gesl;" }], [2, "&cuepr;"], [0, "&cuesc;"], [0, "&NotPrecedesSlantEqual;"], [0, "&NotSucceedsSlantEqual;"], [0, "&NotSquareSubsetEqual;"], [0, "&NotSquareSupersetEqual;"], [2, "&lnsim;"], [0, "&gnsim;"], [0, "&precnsim;"], [0, "&scnsim;"], [0, "&nltri;"], [0, "&NotRightTriangle;"], [0, "&nltrie;"], [0, "&NotRightTriangleEqual;"], [0, "&vellip;"], [0, "&ctdot;"], [0, "&utdot;"], [0, "&dtdot;"], [0, "&disin;"], [0, "&isinsv;"], [0, "&isins;"], [0, { v: "&isindot;", n: 824, o: "&notindot;" }], [0, "&notinvc;"], [0, "&notinvb;"], [1, { v: "&isinE;", n: 824, o: "&notinE;" }], [0, "&nisd;"], [0, "&xnis;"], [0, "&nis;"], [0, "&notnivc;"], [0, "&notnivb;"], [6, "&barwed;"], [0, "&Barwed;"], [1, "&lceil;"], [0, "&rceil;"], [0, "&LeftFloor;"], [0, "&rfloor;"], [0, "&drcrop;"], [0, "&dlcrop;"], [0, "&urcrop;"], [0, "&ulcrop;"], [0, "&bnot;"], [1, "&profline;"], [0, "&profsurf;"], [1, "&telrec;"], [0, "&target;"], [5, "&ulcorn;"], [0, "&urcorn;"], [0, "&dlcorn;"], [0, "&drcorn;"], [2, "&frown;"], [0, "&smile;"], [9, "&cylcty;"], [0, "&profalar;"], [7, "&topbot;"], [6, "&ovbar;"], [1, "&solbar;"], [60, "&angzarr;"], [51, "&lmoustache;"], [0, "&rmoustache;"], [2, "&OverBracket;"], [0, "&bbrk;"], [0, "&bbrktbrk;"], [37, "&OverParenthesis;"], [0, "&UnderParenthesis;"], [0, "&OverBrace;"], [0, "&UnderBrace;"], [2, "&trpezium;"], [4, "&elinters;"], [59, "&blank;"], [164, "&circledS;"], [55, "&boxh;"], [1, "&boxv;"], [9, "&boxdr;"], [3, "&boxdl;"], [3, "&boxur;"], [3, "&boxul;"], [3, "&boxvr;"], [7, "&boxvl;"], [7, "&boxhd;"], [7, "&boxhu;"], [7, "&boxvh;"], [19, "&boxH;"], [0, "&boxV;"], [0, "&boxdR;"], [0, "&boxDr;"], [0, "&boxDR;"], [0, "&boxdL;"], [0, "&boxDl;"], [0, "&boxDL;"], [0, "&boxuR;"], [0, "&boxUr;"], [0, "&boxUR;"], [0, "&boxuL;"], [0, "&boxUl;"], [0, "&boxUL;"], [0, "&boxvR;"], [0, "&boxVr;"], [0, "&boxVR;"], [0, "&boxvL;"], [0, "&boxVl;"], [0, "&boxVL;"], [0, "&boxHd;"], [0, "&boxhD;"], [0, "&boxHD;"], [0, "&boxHu;"], [0, "&boxhU;"], [0, "&boxHU;"], [0, "&boxvH;"], [0, "&boxVh;"], [0, "&boxVH;"], [19, "&uhblk;"], [3, "&lhblk;"], [3, "&block;"], [8, "&blk14;"], [0, "&blk12;"], [0, "&blk34;"], [13, "&square;"], [8, "&blacksquare;"], [0, "&EmptyVerySmallSquare;"], [1, "&rect;"], [0, "&marker;"], [2, "&fltns;"], [1, "&bigtriangleup;"], [0, "&blacktriangle;"], [0, "&triangle;"], [2, "&blacktriangleright;"], [0, "&rtri;"], [3, "&bigtriangledown;"], [0, "&blacktriangledown;"], [0, "&dtri;"], [2, "&blacktriangleleft;"], [0, "&ltri;"], [6, "&loz;"], [0, "&cir;"], [32, "&tridot;"], [2, "&bigcirc;"], [8, "&ultri;"], [0, "&urtri;"], [0, "&lltri;"], [0, "&EmptySmallSquare;"], [0, "&FilledSmallSquare;"], [8, "&bigstar;"], [0, "&star;"], [7, "&phone;"], [49, "&female;"], [1, "&male;"], [29, "&spades;"], [2, "&clubs;"], [1, "&hearts;"], [0, "&diamondsuit;"], [3, "&sung;"], [2, "&flat;"], [0, "&natural;"], [0, "&sharp;"], [163, "&check;"], [3, "&cross;"], [8, "&malt;"], [21, "&sext;"], [33, "&VerticalSeparator;"], [25, "&lbbrk;"], [0, "&rbbrk;"], [84, "&bsolhsub;"], [0, "&suphsol;"], [28, "&LeftDoubleBracket;"], [0, "&RightDoubleBracket;"], [0, "&lang;"], [0, "&rang;"], [0, "&Lang;"], [0, "&Rang;"], [0, "&loang;"], [0, "&roang;"], [7, "&longleftarrow;"], [0, "&longrightarrow;"], [0, "&longleftrightarrow;"], [0, "&DoubleLongLeftArrow;"], [0, "&DoubleLongRightArrow;"], [0, "&DoubleLongLeftRightArrow;"], [1, "&longmapsto;"], [2, "&dzigrarr;"], [258, "&nvlArr;"], [0, "&nvrArr;"], [0, "&nvHarr;"], [0, "&Map;"], [6, "&lbarr;"], [0, "&bkarow;"], [0, "&lBarr;"], [0, "&dbkarow;"], [0, "&drbkarow;"], [0, "&DDotrahd;"], [0, "&UpArrowBar;"], [0, "&DownArrowBar;"], [2, "&Rarrtl;"], [2, "&latail;"], [0, "&ratail;"], [0, "&lAtail;"], [0, "&rAtail;"], [0, "&larrfs;"], [0, "&rarrfs;"], [0, "&larrbfs;"], [0, "&rarrbfs;"], [2, "&nwarhk;"], [0, "&nearhk;"], [0, "&hksearow;"], [0, "&hkswarow;"], [0, "&nwnear;"], [0, "&nesear;"], [0, "&seswar;"], [0, "&swnwar;"], [8, { v: "&rarrc;", n: 824, o: "&nrarrc;" }], [1, "&cudarrr;"], [0, "&ldca;"], [0, "&rdca;"], [0, "&cudarrl;"], [0, "&larrpl;"], [2, "&curarrm;"], [0, "&cularrp;"], [7, "&rarrpl;"], [2, "&harrcir;"], [0, "&Uarrocir;"], [0, "&lurdshar;"], [0, "&ldrushar;"], [2, "&LeftRightVector;"], [0, "&RightUpDownVector;"], [0, "&DownLeftRightVector;"], [0, "&LeftUpDownVector;"], [0, "&LeftVectorBar;"], [0, "&RightVectorBar;"], [0, "&RightUpVectorBar;"], [0, "&RightDownVectorBar;"], [0, "&DownLeftVectorBar;"], [0, "&DownRightVectorBar;"], [0, "&LeftUpVectorBar;"], [0, "&LeftDownVectorBar;"], [0, "&LeftTeeVector;"], [0, "&RightTeeVector;"], [0, "&RightUpTeeVector;"], [0, "&RightDownTeeVector;"], [0, "&DownLeftTeeVector;"], [0, "&DownRightTeeVector;"], [0, "&LeftUpTeeVector;"], [0, "&LeftDownTeeVector;"], [0, "&lHar;"], [0, "&uHar;"], [0, "&rHar;"], [0, "&dHar;"], [0, "&luruhar;"], [0, "&ldrdhar;"], [0, "&ruluhar;"], [0, "&rdldhar;"], [0, "&lharul;"], [0, "&llhard;"], [0, "&rharul;"], [0, "&lrhard;"], [0, "&udhar;"], [0, "&duhar;"], [0, "&RoundImplies;"], [0, "&erarr;"], [0, "&simrarr;"], [0, "&larrsim;"], [0, "&rarrsim;"], [0, "&rarrap;"], [0, "&ltlarr;"], [1, "&gtrarr;"], [0, "&subrarr;"], [1, "&suplarr;"], [0, "&lfisht;"], [0, "&rfisht;"], [0, "&ufisht;"], [0, "&dfisht;"], [5, "&lopar;"], [0, "&ropar;"], [4, "&lbrke;"], [0, "&rbrke;"], [0, "&lbrkslu;"], [0, "&rbrksld;"], [0, "&lbrksld;"], [0, "&rbrkslu;"], [0, "&langd;"], [0, "&rangd;"], [0, "&lparlt;"], [0, "&rpargt;"], [0, "&gtlPar;"], [0, "&ltrPar;"], [3, "&vzigzag;"], [1, "&vangrt;"], [0, "&angrtvbd;"], [6, "&ange;"], [0, "&range;"], [0, "&dwangle;"], [0, "&uwangle;"], [0, "&angmsdaa;"], [0, "&angmsdab;"], [0, "&angmsdac;"], [0, "&angmsdad;"], [0, "&angmsdae;"], [0, "&angmsdaf;"], [0, "&angmsdag;"], [0, "&angmsdah;"], [0, "&bemptyv;"], [0, "&demptyv;"], [0, "&cemptyv;"], [0, "&raemptyv;"], [0, "&laemptyv;"], [0, "&ohbar;"], [0, "&omid;"], [0, "&opar;"], [1, "&operp;"], [1, "&olcross;"], [0, "&odsold;"], [1, "&olcir;"], [0, "&ofcir;"], [0, "&olt;"], [0, "&ogt;"], [0, "&cirscir;"], [0, "&cirE;"], [0, "&solb;"], [0, "&bsolb;"], [3, "&boxbox;"], [3, "&trisb;"], [0, "&rtriltri;"], [0, { v: "&LeftTriangleBar;", n: 824, o: "&NotLeftTriangleBar;" }], [0, { v: "&RightTriangleBar;", n: 824, o: "&NotRightTriangleBar;" }], [11, "&iinfin;"], [0, "&infintie;"], [0, "&nvinfin;"], [4, "&eparsl;"], [0, "&smeparsl;"], [0, "&eqvparsl;"], [5, "&blacklozenge;"], [8, "&RuleDelayed;"], [1, "&dsol;"], [9, "&bigodot;"], [0, "&bigoplus;"], [0, "&bigotimes;"], [1, "&biguplus;"], [1, "&bigsqcup;"], [5, "&iiiint;"], [0, "&fpartint;"], [2, "&cirfnint;"], [0, "&awint;"], [0, "&rppolint;"], [0, "&scpolint;"], [0, "&npolint;"], [0, "&pointint;"], [0, "&quatint;"], [0, "&intlarhk;"], [10, "&pluscir;"], [0, "&plusacir;"], [0, "&simplus;"], [0, "&plusdu;"], [0, "&plussim;"], [0, "&plustwo;"], [1, "&mcomma;"], [0, "&minusdu;"], [2, "&loplus;"], [0, "&roplus;"], [0, "&Cross;"], [0, "&timesd;"], [0, "&timesbar;"], [1, "&smashp;"], [0, "&lotimes;"], [0, "&rotimes;"], [0, "&otimesas;"], [0, "&Otimes;"], [0, "&odiv;"], [0, "&triplus;"], [0, "&triminus;"], [0, "&tritime;"], [0, "&intprod;"], [2, "&amalg;"], [0, "&capdot;"], [1, "&ncup;"], [0, "&ncap;"], [0, "&capand;"], [0, "&cupor;"], [0, "&cupcap;"], [0, "&capcup;"], [0, "&cupbrcap;"], [0, "&capbrcup;"], [0, "&cupcup;"], [0, "&capcap;"], [0, "&ccups;"], [0, "&ccaps;"], [2, "&ccupssm;"], [2, "&And;"], [0, "&Or;"], [0, "&andand;"], [0, "&oror;"], [0, "&orslope;"], [0, "&andslope;"], [1, "&andv;"], [0, "&orv;"], [0, "&andd;"], [0, "&ord;"], [1, "&wedbar;"], [6, "&sdote;"], [3, "&simdot;"], [2, { v: "&congdot;", n: 824, o: "&ncongdot;" }], [0, "&easter;"], [0, "&apacir;"], [0, { v: "&apE;", n: 824, o: "&napE;" }], [0, "&eplus;"], [0, "&pluse;"], [0, "&Esim;"], [0, "&Colone;"], [0, "&Equal;"], [1, "&ddotseq;"], [0, "&equivDD;"], [0, "&ltcir;"], [0, "&gtcir;"], [0, "&ltquest;"], [0, "&gtquest;"], [0, { v: "&leqslant;", n: 824, o: "&nleqslant;" }], [0, { v: "&geqslant;", n: 824, o: "&ngeqslant;" }], [0, "&lesdot;"], [0, "&gesdot;"], [0, "&lesdoto;"], [0, "&gesdoto;"], [0, "&lesdotor;"], [0, "&gesdotol;"], [0, "&lap;"], [0, "&gap;"], [0, "&lne;"], [0, "&gne;"], [0, "&lnap;"], [0, "&gnap;"], [0, "&lEg;"], [0, "&gEl;"], [0, "&lsime;"], [0, "&gsime;"], [0, "&lsimg;"], [0, "&gsiml;"], [0, "&lgE;"], [0, "&glE;"], [0, "&lesges;"], [0, "&gesles;"], [0, "&els;"], [0, "&egs;"], [0, "&elsdot;"], [0, "&egsdot;"], [0, "&el;"], [0, "&eg;"], [2, "&siml;"], [0, "&simg;"], [0, "&simlE;"], [0, "&simgE;"], [0, { v: "&LessLess;", n: 824, o: "&NotNestedLessLess;" }], [0, { v: "&GreaterGreater;", n: 824, o: "&NotNestedGreaterGreater;" }], [1, "&glj;"], [0, "&gla;"], [0, "&ltcc;"], [0, "&gtcc;"], [0, "&lescc;"], [0, "&gescc;"], [0, "&smt;"], [0, "&lat;"], [0, { v: "&smte;", n: 65024, o: "&smtes;" }], [0, { v: "&late;", n: 65024, o: "&lates;" }], [0, "&bumpE;"], [0, { v: "&PrecedesEqual;", n: 824, o: "&NotPrecedesEqual;" }], [0, { v: "&sce;", n: 824, o: "&NotSucceedsEqual;" }], [2, "&prE;"], [0, "&scE;"], [0, "&precneqq;"], [0, "&scnE;"], [0, "&prap;"], [0, "&scap;"], [0, "&precnapprox;"], [0, "&scnap;"], [0, "&Pr;"], [0, "&Sc;"], [0, "&subdot;"], [0, "&supdot;"], [0, "&subplus;"], [0, "&supplus;"], [0, "&submult;"], [0, "&supmult;"], [0, "&subedot;"], [0, "&supedot;"], [0, { v: "&subE;", n: 824, o: "&nsubE;" }], [0, { v: "&supE;", n: 824, o: "&nsupE;" }], [0, "&subsim;"], [0, "&supsim;"], [2, { v: "&subnE;", n: 65024, o: "&varsubsetneqq;" }], [0, { v: "&supnE;", n: 65024, o: "&varsupsetneqq;" }], [2, "&csub;"], [0, "&csup;"], [0, "&csube;"], [0, "&csupe;"], [0, "&subsup;"], [0, "&supsub;"], [0, "&subsub;"], [0, "&supsup;"], [0, "&suphsub;"], [0, "&supdsub;"], [0, "&forkv;"], [0, "&topfork;"], [0, "&mlcp;"], [8, "&Dashv;"], [1, "&Vdashl;"], [0, "&Barv;"], [0, "&vBar;"], [0, "&vBarv;"], [1, "&Vbar;"], [0, "&Not;"], [0, "&bNot;"], [0, "&rnmid;"], [0, "&cirmid;"], [0, "&midcir;"], [0, "&topcir;"], [0, "&nhpar;"], [0, "&parsim;"], [9, { v: "&parsl;", n: 8421, o: "&nparsl;" }], [44343, { n: new Map(/* @__PURE__ */ restoreDiff([[56476, "&Ascr;"], [1, "&Cscr;"], [0, "&Dscr;"], [2, "&Gscr;"], [2, "&Jscr;"], [0, "&Kscr;"], [2, "&Nscr;"], [0, "&Oscr;"], [0, "&Pscr;"], [0, "&Qscr;"], [1, "&Sscr;"], [0, "&Tscr;"], [0, "&Uscr;"], [0, "&Vscr;"], [0, "&Wscr;"], [0, "&Xscr;"], [0, "&Yscr;"], [0, "&Zscr;"], [0, "&ascr;"], [0, "&bscr;"], [0, "&cscr;"], [0, "&dscr;"], [1, "&fscr;"], [1, "&hscr;"], [0, "&iscr;"], [0, "&jscr;"], [0, "&kscr;"], [0, "&lscr;"], [0, "&mscr;"], [0, "&nscr;"], [1, "&pscr;"], [0, "&qscr;"], [0, "&rscr;"], [0, "&sscr;"], [0, "&tscr;"], [0, "&uscr;"], [0, "&vscr;"], [0, "&wscr;"], [0, "&xscr;"], [0, "&yscr;"], [0, "&zscr;"], [52, "&Afr;"], [0, "&Bfr;"], [1, "&Dfr;"], [0, "&Efr;"], [0, "&Ffr;"], [0, "&Gfr;"], [2, "&Jfr;"], [0, "&Kfr;"], [0, "&Lfr;"], [0, "&Mfr;"], [0, "&Nfr;"], [0, "&Ofr;"], [0, "&Pfr;"], [0, "&Qfr;"], [1, "&Sfr;"], [0, "&Tfr;"], [0, "&Ufr;"], [0, "&Vfr;"], [0, "&Wfr;"], [0, "&Xfr;"], [0, "&Yfr;"], [1, "&afr;"], [0, "&bfr;"], [0, "&cfr;"], [0, "&dfr;"], [0, "&efr;"], [0, "&ffr;"], [0, "&gfr;"], [0, "&hfr;"], [0, "&ifr;"], [0, "&jfr;"], [0, "&kfr;"], [0, "&lfr;"], [0, "&mfr;"], [0, "&nfr;"], [0, "&ofr;"], [0, "&pfr;"], [0, "&qfr;"], [0, "&rfr;"], [0, "&sfr;"], [0, "&tfr;"], [0, "&ufr;"], [0, "&vfr;"], [0, "&wfr;"], [0, "&xfr;"], [0, "&yfr;"], [0, "&zfr;"], [0, "&Aopf;"], [0, "&Bopf;"], [1, "&Dopf;"], [0, "&Eopf;"], [0, "&Fopf;"], [0, "&Gopf;"], [1, "&Iopf;"], [0, "&Jopf;"], [0, "&Kopf;"], [0, "&Lopf;"], [0, "&Mopf;"], [1, "&Oopf;"], [3, "&Sopf;"], [0, "&Topf;"], [0, "&Uopf;"], [0, "&Vopf;"], [0, "&Wopf;"], [0, "&Xopf;"], [0, "&Yopf;"], [1, "&aopf;"], [0, "&bopf;"], [0, "&copf;"], [0, "&dopf;"], [0, "&eopf;"], [0, "&fopf;"], [0, "&gopf;"], [0, "&hopf;"], [0, "&iopf;"], [0, "&jopf;"], [0, "&kopf;"], [0, "&lopf;"], [0, "&mopf;"], [0, "&nopf;"], [0, "&oopf;"], [0, "&popf;"], [0, "&qopf;"], [0, "&ropf;"], [0, "&sopf;"], [0, "&topf;"], [0, "&uopf;"], [0, "&vopf;"], [0, "&wopf;"], [0, "&xopf;"], [0, "&yopf;"], [0, "&zopf;"]])) }], [8906, "&fflig;"], [0, "&filig;"], [0, "&fllig;"], [0, "&ffilig;"], [0, "&ffllig;"]]));

// node_modules/entities/lib/esm/escape.js
var xmlCodeMap = /* @__PURE__ */ new Map([
  [34, "&quot;"],
  [38, "&amp;"],
  [39, "&apos;"],
  [60, "&lt;"],
  [62, "&gt;"]
]);
var getCodePoint = (
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  String.prototype.codePointAt != null ? (str, index) => str.codePointAt(index) : (
    // http://mathiasbynens.be/notes/javascript-encoding#surrogate-formulae
    (c, index) => (c.charCodeAt(index) & 64512) === 55296 ? (c.charCodeAt(index) - 55296) * 1024 + c.charCodeAt(index + 1) - 56320 + 65536 : c.charCodeAt(index)
  )
);
function getEscaper(regex, map) {
  return function escape3(data) {
    let match2;
    let lastIdx = 0;
    let result = "";
    while (match2 = regex.exec(data)) {
      if (lastIdx !== match2.index) {
        result += data.substring(lastIdx, match2.index);
      }
      result += map.get(match2[0].charCodeAt(0));
      lastIdx = match2.index + 1;
    }
    return result + data.substring(lastIdx);
  };
}
var escapeUTF8 = getEscaper(/[&<>'"]/g, xmlCodeMap);
var escapeAttribute = getEscaper(/["&\u00A0]/g, /* @__PURE__ */ new Map([
  [34, "&quot;"],
  [38, "&amp;"],
  [160, "&nbsp;"]
]));
var escapeText = getEscaper(/[&<>\u00A0]/g, /* @__PURE__ */ new Map([
  [38, "&amp;"],
  [60, "&lt;"],
  [62, "&gt;"],
  [160, "&nbsp;"]
]));

// node_modules/entities/lib/esm/index.js
var EntityLevel;
(function(EntityLevel2) {
  EntityLevel2[EntityLevel2["XML"] = 0] = "XML";
  EntityLevel2[EntityLevel2["HTML"] = 1] = "HTML";
})(EntityLevel || (EntityLevel = {}));
var EncodingMode;
(function(EncodingMode2) {
  EncodingMode2[EncodingMode2["UTF8"] = 0] = "UTF8";
  EncodingMode2[EncodingMode2["ASCII"] = 1] = "ASCII";
  EncodingMode2[EncodingMode2["Extensive"] = 2] = "Extensive";
  EncodingMode2[EncodingMode2["Attribute"] = 3] = "Attribute";
  EncodingMode2[EncodingMode2["Text"] = 4] = "Text";
})(EncodingMode || (EncodingMode = {}));

// node_modules/markdown-it/lib/common/utils.mjs
function _class(obj) {
  return Object.prototype.toString.call(obj);
}
function isString(obj) {
  return _class(obj) === "[object String]";
}
var _hasOwnProperty = Object.prototype.hasOwnProperty;
function has(object, key) {
  return _hasOwnProperty.call(object, key);
}
function assign2(obj) {
  const sources = Array.prototype.slice.call(arguments, 1);
  sources.forEach(function(source) {
    if (!source) {
      return;
    }
    if (typeof source !== "object") {
      throw new TypeError(source + "must be object");
    }
    Object.keys(source).forEach(function(key) {
      obj[key] = source[key];
    });
  });
  return obj;
}
function arrayReplaceAt(src, pos, newElements) {
  return [].concat(src.slice(0, pos), newElements, src.slice(pos + 1));
}
function isValidEntityCode(c) {
  if (c >= 55296 && c <= 57343) {
    return false;
  }
  if (c >= 64976 && c <= 65007) {
    return false;
  }
  if ((c & 65535) === 65535 || (c & 65535) === 65534) {
    return false;
  }
  if (c >= 0 && c <= 8) {
    return false;
  }
  if (c === 11) {
    return false;
  }
  if (c >= 14 && c <= 31) {
    return false;
  }
  if (c >= 127 && c <= 159) {
    return false;
  }
  if (c > 1114111) {
    return false;
  }
  return true;
}
function fromCodePoint2(c) {
  if (c > 65535) {
    c -= 65536;
    const surrogate1 = 55296 + (c >> 10);
    const surrogate2 = 56320 + (c & 1023);
    return String.fromCharCode(surrogate1, surrogate2);
  }
  return String.fromCharCode(c);
}
var UNESCAPE_MD_RE = /\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g;
var ENTITY_RE = /&([a-z#][a-z0-9]{1,31});/gi;
var UNESCAPE_ALL_RE = new RegExp(UNESCAPE_MD_RE.source + "|" + ENTITY_RE.source, "gi");
var DIGITAL_ENTITY_TEST_RE = /^#((?:x[a-f0-9]{1,8}|[0-9]{1,8}))$/i;
function replaceEntityPattern(match2, name) {
  if (name.charCodeAt(0) === 35 && DIGITAL_ENTITY_TEST_RE.test(name)) {
    const code2 = name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
    if (isValidEntityCode(code2)) {
      return fromCodePoint2(code2);
    }
    return match2;
  }
  const decoded = decodeHTML(match2);
  if (decoded !== match2) {
    return decoded;
  }
  return match2;
}
function unescapeMd(str) {
  if (str.indexOf("\\") < 0) {
    return str;
  }
  return str.replace(UNESCAPE_MD_RE, "$1");
}
function unescapeAll(str) {
  if (str.indexOf("\\") < 0 && str.indexOf("&") < 0) {
    return str;
  }
  return str.replace(UNESCAPE_ALL_RE, function(match2, escaped, entity2) {
    if (escaped) {
      return escaped;
    }
    return replaceEntityPattern(match2, entity2);
  });
}
var HTML_ESCAPE_TEST_RE = /[&<>"]/;
var HTML_ESCAPE_REPLACE_RE = /[&<>"]/g;
var HTML_REPLACEMENTS = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;"
};
function replaceUnsafeChar(ch) {
  return HTML_REPLACEMENTS[ch];
}
function escapeHtml(str) {
  if (HTML_ESCAPE_TEST_RE.test(str)) {
    return str.replace(HTML_ESCAPE_REPLACE_RE, replaceUnsafeChar);
  }
  return str;
}
var REGEXP_ESCAPE_RE = /[.?*+^$[\]\\(){}|-]/g;
function escapeRE(str) {
  return str.replace(REGEXP_ESCAPE_RE, "\\$&");
}
function isSpace(code2) {
  switch (code2) {
    case 9:
    case 32:
      return true;
  }
  return false;
}
function isWhiteSpace(code2) {
  if (code2 >= 8192 && code2 <= 8202) {
    return true;
  }
  switch (code2) {
    case 9:
    // \t
    case 10:
    // \n
    case 11:
    // \v
    case 12:
    // \f
    case 13:
    // \r
    case 32:
    case 160:
    case 5760:
    case 8239:
    case 8287:
    case 12288:
      return true;
  }
  return false;
}
function isPunctChar(ch) {
  return regex_default4.test(ch) || regex_default5.test(ch);
}
function isPunctCharCode(code2) {
  return isPunctChar(fromCodePoint2(code2));
}
function isMdAsciiPunct(ch) {
  switch (ch) {
    case 33:
    case 34:
    case 35:
    case 36:
    case 37:
    case 38:
    case 39:
    case 40:
    case 41:
    case 42:
    case 43:
    case 44:
    case 45:
    case 46:
    case 47:
    case 58:
    case 59:
    case 60:
    case 61:
    case 62:
    case 63:
    case 64:
    case 91:
    case 92:
    case 93:
    case 94:
    case 95:
    case 96:
    case 123:
    case 124:
    case 125:
    case 126:
      return true;
    default:
      return false;
  }
}
function normalizeReference(str) {
  str = str.trim().replace(/\s+/g, " ");
  if ("\u1E9E".toLowerCase() === "\u1E7E") {
    str = str.replace(/ẞ/g, "\xDF");
  }
  return str.toLowerCase().toUpperCase();
}
function isAsciiTrimmable(c) {
  return c === 32 || c === 9 || c === 10 || c === 13;
}
function asciiTrim(str) {
  let start = 0;
  for (; start < str.length; start++) {
    if (!isAsciiTrimmable(str.charCodeAt(start))) {
      break;
    }
  }
  let end = str.length - 1;
  for (; end >= start; end--) {
    if (!isAsciiTrimmable(str.charCodeAt(end))) {
      break;
    }
  }
  return str.slice(start, end + 1);
}
var lib = { mdurl: mdurl_exports, ucmicro: uc_exports };

// node_modules/markdown-it/lib/helpers/index.mjs
var helpers_exports = {};
__export(helpers_exports, {
  parseLinkDestination: () => parseLinkDestination,
  parseLinkLabel: () => parseLinkLabel,
  parseLinkTitle: () => parseLinkTitle
});

// node_modules/markdown-it/lib/helpers/parse_link_label.mjs
function parseLinkLabel(state, start, disableNested) {
  let level, found, marker, prevPos;
  const max = state.posMax;
  const oldPos = state.pos;
  state.pos = start + 1;
  level = 1;
  while (state.pos < max) {
    marker = state.src.charCodeAt(state.pos);
    if (marker === 93) {
      level--;
      if (level === 0) {
        found = true;
        break;
      }
    }
    prevPos = state.pos;
    state.md.inline.skipToken(state);
    if (marker === 91) {
      if (prevPos === state.pos - 1) {
        level++;
      } else if (disableNested) {
        state.pos = oldPos;
        return -1;
      }
    }
  }
  let labelEnd = -1;
  if (found) {
    labelEnd = state.pos;
  }
  state.pos = oldPos;
  return labelEnd;
}

// node_modules/markdown-it/lib/helpers/parse_link_destination.mjs
function parseLinkDestination(str, start, max) {
  let code2;
  let pos = start;
  const result = {
    ok: false,
    pos: 0,
    str: ""
  };
  if (str.charCodeAt(pos) === 60) {
    pos++;
    while (pos < max) {
      code2 = str.charCodeAt(pos);
      if (code2 === 10) {
        return result;
      }
      if (code2 === 60) {
        return result;
      }
      if (code2 === 62) {
        result.pos = pos + 1;
        result.str = unescapeAll(str.slice(start + 1, pos));
        result.ok = true;
        return result;
      }
      if (code2 === 92 && pos + 1 < max) {
        pos += 2;
        continue;
      }
      pos++;
    }
    return result;
  }
  let level = 0;
  while (pos < max) {
    code2 = str.charCodeAt(pos);
    if (code2 === 32) {
      break;
    }
    if (code2 < 32 || code2 === 127) {
      break;
    }
    if (code2 === 92 && pos + 1 < max) {
      if (str.charCodeAt(pos + 1) === 32) {
        pos++;
        continue;
      }
      pos += 2;
      continue;
    }
    if (code2 === 40) {
      level++;
      if (level > 32) {
        return result;
      }
    }
    if (code2 === 41) {
      if (level === 0) {
        break;
      }
      level--;
    }
    pos++;
  }
  if (start === pos) {
    return result;
  }
  if (level !== 0) {
    return result;
  }
  result.str = unescapeAll(str.slice(start, pos));
  result.pos = pos;
  result.ok = true;
  return result;
}

// node_modules/markdown-it/lib/helpers/parse_link_title.mjs
function parseLinkTitle(str, start, max, prev_state) {
  let code2;
  let pos = start;
  const state = {
    // if `true`, this is a valid link title
    ok: false,
    // if `true`, this link can be continued on the next line
    can_continue: false,
    // if `ok`, it's the position of the first character after the closing marker
    pos: 0,
    // if `ok`, it's the unescaped title
    str: "",
    // expected closing marker character code
    marker: 0
  };
  if (prev_state) {
    state.str = prev_state.str;
    state.marker = prev_state.marker;
  } else {
    if (pos >= max) {
      return state;
    }
    let marker = str.charCodeAt(pos);
    if (marker !== 34 && marker !== 39 && marker !== 40) {
      return state;
    }
    start++;
    pos++;
    if (marker === 40) {
      marker = 41;
    }
    state.marker = marker;
  }
  while (pos < max) {
    code2 = str.charCodeAt(pos);
    if (code2 === state.marker) {
      state.pos = pos + 1;
      state.str += unescapeAll(str.slice(start, pos));
      state.ok = true;
      return state;
    } else if (code2 === 40 && state.marker === 41) {
      return state;
    } else if (code2 === 92 && pos + 1 < max) {
      pos++;
    }
    pos++;
  }
  state.can_continue = true;
  state.str += unescapeAll(str.slice(start, pos));
  return state;
}

// node_modules/markdown-it/lib/renderer.mjs
var default_rules = {};
default_rules.code_inline = function(tokens, idx, options, env, slf) {
  const token = tokens[idx];
  return "<code" + slf.renderAttrs(token) + ">" + escapeHtml(token.content) + "</code>";
};
default_rules.code_block = function(tokens, idx, options, env, slf) {
  const token = tokens[idx];
  return "<pre" + slf.renderAttrs(token) + "><code>" + escapeHtml(tokens[idx].content) + "</code></pre>\n";
};
default_rules.fence = function(tokens, idx, options, env, slf) {
  const token = tokens[idx];
  const info = token.info ? unescapeAll(token.info).trim() : "";
  let langName = "";
  let langAttrs = "";
  if (info) {
    const arr = info.split(/(\s+)/g);
    langName = arr[0];
    langAttrs = arr.slice(2).join("");
  }
  let highlighted;
  if (options.highlight) {
    highlighted = options.highlight(token.content, langName, langAttrs) || escapeHtml(token.content);
  } else {
    highlighted = escapeHtml(token.content);
  }
  if (highlighted.indexOf("<pre") === 0) {
    return highlighted + "\n";
  }
  if (info) {
    const i = token.attrIndex("class");
    const tmpAttrs = token.attrs ? token.attrs.slice() : [];
    if (i < 0) {
      tmpAttrs.push(["class", options.langPrefix + langName]);
    } else {
      tmpAttrs[i] = tmpAttrs[i].slice();
      tmpAttrs[i][1] += " " + options.langPrefix + langName;
    }
    const tmpToken = {
      attrs: tmpAttrs
    };
    return `<pre><code${slf.renderAttrs(tmpToken)}>${highlighted}</code></pre>
`;
  }
  return `<pre><code${slf.renderAttrs(token)}>${highlighted}</code></pre>
`;
};
default_rules.image = function(tokens, idx, options, env, slf) {
  const token = tokens[idx];
  token.attrs[token.attrIndex("alt")][1] = slf.renderInlineAsText(token.children, options, env);
  return slf.renderToken(tokens, idx, options);
};
default_rules.hardbreak = function(tokens, idx, options) {
  return options.xhtmlOut ? "<br />\n" : "<br>\n";
};
default_rules.softbreak = function(tokens, idx, options) {
  return options.breaks ? options.xhtmlOut ? "<br />\n" : "<br>\n" : "\n";
};
default_rules.text = function(tokens, idx) {
  return escapeHtml(tokens[idx].content);
};
default_rules.html_block = function(tokens, idx) {
  return tokens[idx].content;
};
default_rules.html_inline = function(tokens, idx) {
  return tokens[idx].content;
};
function Renderer() {
  this.rules = assign2({}, default_rules);
}
Renderer.prototype.renderAttrs = function renderAttrs(token) {
  let i, l3, result;
  if (!token.attrs) {
    return "";
  }
  result = "";
  for (i = 0, l3 = token.attrs.length; i < l3; i++) {
    result += " " + escapeHtml(token.attrs[i][0]) + '="' + escapeHtml(token.attrs[i][1]) + '"';
  }
  return result;
};
Renderer.prototype.renderToken = function renderToken(tokens, idx, options) {
  const token = tokens[idx];
  let result = "";
  if (token.hidden) {
    return "";
  }
  if (token.block && token.nesting !== -1 && idx && tokens[idx - 1].hidden) {
    result += "\n";
  }
  result += (token.nesting === -1 ? "</" : "<") + token.tag;
  result += this.renderAttrs(token);
  if (token.nesting === 0 && options.xhtmlOut) {
    result += " /";
  }
  let needLf = false;
  if (token.block) {
    needLf = true;
    if (token.nesting === 1) {
      if (idx + 1 < tokens.length) {
        const nextToken = tokens[idx + 1];
        if (nextToken.type === "inline" || nextToken.hidden) {
          needLf = false;
        } else if (nextToken.nesting === -1 && nextToken.tag === token.tag) {
          needLf = false;
        }
      }
    }
  }
  result += needLf ? ">\n" : ">";
  return result;
};
Renderer.prototype.renderInline = function(tokens, options, env) {
  let result = "";
  const rules = this.rules;
  for (let i = 0, len = tokens.length; i < len; i++) {
    const type = tokens[i].type;
    if (typeof rules[type] !== "undefined") {
      result += rules[type](tokens, i, options, env, this);
    } else {
      result += this.renderToken(tokens, i, options);
    }
  }
  return result;
};
Renderer.prototype.renderInlineAsText = function(tokens, options, env) {
  let result = "";
  for (let i = 0, len = tokens.length; i < len; i++) {
    switch (tokens[i].type) {
      case "text":
        result += tokens[i].content;
        break;
      case "image":
        result += this.renderInlineAsText(tokens[i].children, options, env);
        break;
      case "html_inline":
      case "html_block":
        result += tokens[i].content;
        break;
      case "softbreak":
      case "hardbreak":
        result += "\n";
        break;
      default:
    }
  }
  return result;
};
Renderer.prototype.render = function(tokens, options, env) {
  let result = "";
  const rules = this.rules;
  for (let i = 0, len = tokens.length; i < len; i++) {
    const type = tokens[i].type;
    if (type === "inline") {
      result += this.renderInline(tokens[i].children, options, env);
    } else if (typeof rules[type] !== "undefined") {
      result += rules[type](tokens, i, options, env, this);
    } else {
      result += this.renderToken(tokens, i, options, env);
    }
  }
  return result;
};
var renderer_default = Renderer;

// node_modules/markdown-it/lib/ruler.mjs
function Ruler() {
  this.__rules__ = [];
  this.__cache__ = null;
}
Ruler.prototype.__find__ = function(name) {
  for (let i = 0; i < this.__rules__.length; i++) {
    if (this.__rules__[i].name === name) {
      return i;
    }
  }
  return -1;
};
Ruler.prototype.__compile__ = function() {
  const self = this;
  const chains = [""];
  self.__rules__.forEach(function(rule) {
    if (!rule.enabled) {
      return;
    }
    rule.alt.forEach(function(altName) {
      if (chains.indexOf(altName) < 0) {
        chains.push(altName);
      }
    });
  });
  self.__cache__ = {};
  chains.forEach(function(chain) {
    self.__cache__[chain] = [];
    self.__rules__.forEach(function(rule) {
      if (!rule.enabled) {
        return;
      }
      if (chain && rule.alt.indexOf(chain) < 0) {
        return;
      }
      self.__cache__[chain].push(rule.fn);
    });
  });
};
Ruler.prototype.at = function(name, fn2, options) {
  const index = this.__find__(name);
  const opt = options || {};
  if (index === -1) {
    throw new Error("Parser rule not found: " + name);
  }
  this.__rules__[index].fn = fn2;
  this.__rules__[index].alt = opt.alt || [];
  this.__cache__ = null;
};
Ruler.prototype.before = function(beforeName, ruleName, fn2, options) {
  const index = this.__find__(beforeName);
  const opt = options || {};
  if (index === -1) {
    throw new Error("Parser rule not found: " + beforeName);
  }
  this.__rules__.splice(index, 0, {
    name: ruleName,
    enabled: true,
    fn: fn2,
    alt: opt.alt || []
  });
  this.__cache__ = null;
};
Ruler.prototype.after = function(afterName, ruleName, fn2, options) {
  const index = this.__find__(afterName);
  const opt = options || {};
  if (index === -1) {
    throw new Error("Parser rule not found: " + afterName);
  }
  this.__rules__.splice(index + 1, 0, {
    name: ruleName,
    enabled: true,
    fn: fn2,
    alt: opt.alt || []
  });
  this.__cache__ = null;
};
Ruler.prototype.push = function(ruleName, fn2, options) {
  const opt = options || {};
  this.__rules__.push({
    name: ruleName,
    enabled: true,
    fn: fn2,
    alt: opt.alt || []
  });
  this.__cache__ = null;
};
Ruler.prototype.enable = function(list2, ignoreInvalid) {
  if (!Array.isArray(list2)) {
    list2 = [list2];
  }
  const result = [];
  list2.forEach(function(name) {
    const idx = this.__find__(name);
    if (idx < 0) {
      if (ignoreInvalid) {
        return;
      }
      throw new Error("Rules manager: invalid rule name " + name);
    }
    this.__rules__[idx].enabled = true;
    result.push(name);
  }, this);
  this.__cache__ = null;
  return result;
};
Ruler.prototype.enableOnly = function(list2, ignoreInvalid) {
  if (!Array.isArray(list2)) {
    list2 = [list2];
  }
  this.__rules__.forEach(function(rule) {
    rule.enabled = false;
  });
  this.enable(list2, ignoreInvalid);
};
Ruler.prototype.disable = function(list2, ignoreInvalid) {
  if (!Array.isArray(list2)) {
    list2 = [list2];
  }
  const result = [];
  list2.forEach(function(name) {
    const idx = this.__find__(name);
    if (idx < 0) {
      if (ignoreInvalid) {
        return;
      }
      throw new Error("Rules manager: invalid rule name " + name);
    }
    this.__rules__[idx].enabled = false;
    result.push(name);
  }, this);
  this.__cache__ = null;
  return result;
};
Ruler.prototype.getRules = function(chainName) {
  if (this.__cache__ === null) {
    this.__compile__();
  }
  return this.__cache__[chainName] || [];
};
var ruler_default = Ruler;

// node_modules/markdown-it/lib/token.mjs
function Token(type, tag, nesting) {
  this.type = type;
  this.tag = tag;
  this.attrs = null;
  this.map = null;
  this.nesting = nesting;
  this.level = 0;
  this.children = null;
  this.content = "";
  this.markup = "";
  this.info = "";
  this.meta = null;
  this.block = false;
  this.hidden = false;
}
Token.prototype.attrIndex = function attrIndex(name) {
  if (!this.attrs) {
    return -1;
  }
  const attrs = this.attrs;
  for (let i = 0, len = attrs.length; i < len; i++) {
    if (attrs[i][0] === name) {
      return i;
    }
  }
  return -1;
};
Token.prototype.attrPush = function attrPush(attrData) {
  if (this.attrs) {
    this.attrs.push(attrData);
  } else {
    this.attrs = [attrData];
  }
};
Token.prototype.attrSet = function attrSet(name, value) {
  const idx = this.attrIndex(name);
  const attrData = [name, value];
  if (idx < 0) {
    this.attrPush(attrData);
  } else {
    this.attrs[idx] = attrData;
  }
};
Token.prototype.attrGet = function attrGet(name) {
  const idx = this.attrIndex(name);
  let value = null;
  if (idx >= 0) {
    value = this.attrs[idx][1];
  }
  return value;
};
Token.prototype.attrJoin = function attrJoin(name, value) {
  const idx = this.attrIndex(name);
  if (idx < 0) {
    this.attrPush([name, value]);
  } else {
    this.attrs[idx][1] = this.attrs[idx][1] + " " + value;
  }
};
var token_default = Token;

// node_modules/markdown-it/lib/rules_core/state_core.mjs
function StateCore(src, md2, env) {
  this.src = src;
  this.env = env;
  this.tokens = [];
  this.inlineMode = false;
  this.md = md2;
}
StateCore.prototype.Token = token_default;
var state_core_default = StateCore;

// node_modules/markdown-it/lib/rules_core/normalize.mjs
var NEWLINES_RE = /\r\n?|\n/g;
var NULL_RE = /\0/g;
function normalize(state) {
  let str;
  str = state.src.replace(NEWLINES_RE, "\n");
  str = str.replace(NULL_RE, "\uFFFD");
  state.src = str;
}

// node_modules/markdown-it/lib/rules_core/block.mjs
function block(state) {
  let token;
  if (state.inlineMode) {
    token = new state.Token("inline", "", 0);
    token.content = state.src;
    token.map = [0, 1];
    token.children = [];
    state.tokens.push(token);
  } else {
    state.md.block.parse(state.src, state.md, state.env, state.tokens);
  }
}

// node_modules/markdown-it/lib/rules_core/inline.mjs
function inline(state) {
  const tokens = state.tokens;
  for (let i = 0, l3 = tokens.length; i < l3; i++) {
    const tok = tokens[i];
    if (tok.type === "inline") {
      state.md.inline.parse(tok.content, state.md, state.env, tok.children);
    }
  }
}

// node_modules/markdown-it/lib/rules_core/linkify.mjs
function isLinkOpen(str) {
  return /^<a[>\s]/i.test(str);
}
function isLinkClose(str) {
  return /^<\/a\s*>/i.test(str);
}
function linkify(state) {
  const blockTokens = state.tokens;
  if (!state.md.options.linkify) {
    return;
  }
  for (let j2 = 0, l3 = blockTokens.length; j2 < l3; j2++) {
    if (blockTokens[j2].type !== "inline" || !state.md.linkify.pretest(blockTokens[j2].content)) {
      continue;
    }
    const tokens = blockTokens[j2].children;
    const replacements = [];
    let htmlLinkLevel = 0;
    for (let i = tokens.length - 1; i >= 0; i--) {
      const currentToken = tokens[i];
      if (currentToken.type === "link_close") {
        i--;
        while (tokens[i].level !== currentToken.level && tokens[i].type !== "link_open") {
          i--;
        }
        continue;
      }
      if (currentToken.type === "html_inline") {
        if (isLinkOpen(currentToken.content) && htmlLinkLevel > 0) {
          htmlLinkLevel--;
        }
        if (isLinkClose(currentToken.content)) {
          htmlLinkLevel++;
        }
      }
      if (htmlLinkLevel > 0) {
        continue;
      }
      if (currentToken.type === "text" && state.md.linkify.test(currentToken.content)) {
        const text2 = currentToken.content;
        let links = state.md.linkify.match(text2);
        const nodes = [];
        let level = currentToken.level;
        let lastPos = 0;
        if (links.length > 0 && links[0].index === 0 && i > 0 && tokens[i - 1].type === "text_special") {
          links = links.slice(1);
        }
        for (let ln = 0; ln < links.length; ln++) {
          const url = links[ln].url;
          const fullUrl = state.md.normalizeLink(url);
          if (!state.md.validateLink(fullUrl)) {
            continue;
          }
          let urlText = links[ln].text;
          if (!links[ln].schema) {
            urlText = state.md.normalizeLinkText("http://" + urlText).replace(/^http:\/\//, "");
          } else if (links[ln].schema === "mailto:" && !/^mailto:/i.test(urlText)) {
            urlText = state.md.normalizeLinkText("mailto:" + urlText).replace(/^mailto:/, "");
          } else {
            urlText = state.md.normalizeLinkText(urlText);
          }
          const pos = links[ln].index;
          if (pos > lastPos) {
            const token = new state.Token("text", "", 0);
            token.content = text2.slice(lastPos, pos);
            token.level = level;
            nodes.push(token);
          }
          const token_o = new state.Token("link_open", "a", 1);
          token_o.attrs = [["href", fullUrl]];
          token_o.level = level++;
          token_o.markup = "linkify";
          token_o.info = "auto";
          nodes.push(token_o);
          const token_t = new state.Token("text", "", 0);
          token_t.content = urlText;
          token_t.level = level;
          nodes.push(token_t);
          const token_c = new state.Token("link_close", "a", -1);
          token_c.level = --level;
          token_c.markup = "linkify";
          token_c.info = "auto";
          nodes.push(token_c);
          lastPos = links[ln].lastIndex;
        }
        if (lastPos < text2.length) {
          const token = new state.Token("text", "", 0);
          token.content = text2.slice(lastPos);
          token.level = level;
          nodes.push(token);
        }
        replacements.push({ index: i, nodes });
      }
    }
    if (replacements.length > 0) {
      let newTokensLength = tokens.length;
      for (const replacement of replacements) {
        newTokensLength += replacement.nodes.length - 1;
      }
      const newTokens = new Array(newTokensLength);
      let replacementIndex = 0;
      let newTokenIndex = 0;
      replacements.reverse();
      for (let i = 0; i < tokens.length; i++) {
        const replacement = replacements[replacementIndex];
        if (replacement?.index === i) {
          for (const node of replacement.nodes) {
            newTokens[newTokenIndex++] = node;
          }
          replacementIndex++;
        } else {
          newTokens[newTokenIndex++] = tokens[i];
        }
      }
      blockTokens[j2].children = newTokens;
    }
  }
}

// node_modules/markdown-it/lib/rules_core/replacements.mjs
var RARE_RE = /\+-|\.\.|\?\?\?\?|!!!!|,,|--/;
var SCOPED_ABBR_TEST_RE = /\((c|tm|r)\)/i;
var SCOPED_ABBR_RE = /\((c|tm|r)\)/ig;
var SCOPED_ABBR = {
  c: "\xA9",
  r: "\xAE",
  tm: "\u2122"
};
function replaceFn(match2, name) {
  return SCOPED_ABBR[name.toLowerCase()];
}
function replace_scoped(inlineTokens) {
  let inside_autolink = 0;
  for (let i = inlineTokens.length - 1; i >= 0; i--) {
    const token = inlineTokens[i];
    if (token.type === "text" && !inside_autolink) {
      token.content = token.content.replace(SCOPED_ABBR_RE, replaceFn);
    }
    if (token.type === "link_open" && token.info === "auto") {
      inside_autolink--;
    }
    if (token.type === "link_close" && token.info === "auto") {
      inside_autolink++;
    }
  }
}
function replace_rare(inlineTokens) {
  let inside_autolink = 0;
  for (let i = inlineTokens.length - 1; i >= 0; i--) {
    const token = inlineTokens[i];
    if (token.type === "text" && !inside_autolink) {
      if (RARE_RE.test(token.content)) {
        token.content = token.content.replace(/\+-/g, "\xB1").replace(/\.{2,}/g, "\u2026").replace(/([?!])…/g, "$1..").replace(/([?!]){4,}/g, "$1$1$1").replace(/,{2,}/g, ",").replace(/(^|[^-])---(?=[^-]|$)/mg, "$1\u2014").replace(/(^|\s)--(?=\s|$)/mg, "$1\u2013").replace(/(^|[^-\s])--(?=[^-\s]|$)/mg, "$1\u2013");
      }
    }
    if (token.type === "link_open" && token.info === "auto") {
      inside_autolink--;
    }
    if (token.type === "link_close" && token.info === "auto") {
      inside_autolink++;
    }
  }
}
function replace(state) {
  let blkIdx;
  if (!state.md.options.typographer) {
    return;
  }
  for (blkIdx = state.tokens.length - 1; blkIdx >= 0; blkIdx--) {
    if (state.tokens[blkIdx].type !== "inline") {
      continue;
    }
    if (SCOPED_ABBR_TEST_RE.test(state.tokens[blkIdx].content)) {
      replace_scoped(state.tokens[blkIdx].children);
    }
    if (RARE_RE.test(state.tokens[blkIdx].content)) {
      replace_rare(state.tokens[blkIdx].children);
    }
  }
}

// node_modules/markdown-it/lib/rules_core/smartquotes.mjs
var QUOTE_TEST_RE = /['"]/;
var QUOTE_RE = /['"]/g;
var APOSTROPHE = "\u2019";
var MAX_OPENERS = 1e3;
function truncateStack(stack2, heads, length) {
  while (stack2.length > length) {
    const item = stack2.pop();
    if (item.isSingleQuote) {
      heads.single = item.prevSameQuoteIdx;
    } else {
      heads.double = item.prevSameQuoteIdx;
    }
  }
}
function addReplacement(replacements, tokenIdx, pos, ch) {
  if (!replacements[tokenIdx]) {
    replacements[tokenIdx] = [];
  }
  replacements[tokenIdx].push({ pos, ch });
}
function applyReplacements(str, replacements) {
  let result = "";
  let lastPos = 0;
  replacements.sort((a, b) => a.pos - b.pos);
  for (let i = 0; i < replacements.length; i++) {
    const replacement = replacements[i];
    result += str.slice(lastPos, replacement.pos) + replacement.ch;
    lastPos = replacement.pos + 1;
  }
  return result + str.slice(lastPos);
}
function process_inlines(tokens, state) {
  let j2;
  const stack2 = [];
  const heads = { single: -1, double: -1 };
  const replacements = {};
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const thisLevel = tokens[i].level;
    for (j2 = stack2.length - 1; j2 >= 0; j2--) {
      if (stack2[j2].level <= thisLevel) {
        break;
      }
    }
    truncateStack(stack2, heads, j2 + 1);
    if (token.type !== "text") {
      continue;
    }
    const text2 = token.content;
    let pos = 0;
    const max = text2.length;
    OUTER:
      while (pos < max) {
        QUOTE_RE.lastIndex = pos;
        const t = QUOTE_RE.exec(text2);
        if (!t) {
          break;
        }
        let canOpen = true;
        let canClose = true;
        pos = t.index + 1;
        const isSingle = t[0] === "'";
        let lastChar = 32;
        if (t.index - 1 >= 0) {
          lastChar = text2.charCodeAt(t.index - 1);
        } else {
          for (j2 = i - 1; j2 >= 0; j2--) {
            if (tokens[j2].type === "softbreak" || tokens[j2].type === "hardbreak") break;
            if (!tokens[j2].content) continue;
            lastChar = tokens[j2].content.charCodeAt(tokens[j2].content.length - 1);
            break;
          }
        }
        let nextChar = 32;
        if (pos < max) {
          nextChar = text2.charCodeAt(pos);
        } else {
          for (j2 = i + 1; j2 < tokens.length; j2++) {
            if (tokens[j2].type === "softbreak" || tokens[j2].type === "hardbreak") break;
            if (!tokens[j2].content) continue;
            nextChar = tokens[j2].content.charCodeAt(0);
            break;
          }
        }
        const isLastPunctChar = isMdAsciiPunct(lastChar) || isPunctCharCode(lastChar);
        const isNextPunctChar = isMdAsciiPunct(nextChar) || isPunctCharCode(nextChar);
        const isLastWhiteSpace = isWhiteSpace(lastChar);
        const isNextWhiteSpace = isWhiteSpace(nextChar);
        if (isNextWhiteSpace) {
          canOpen = false;
        } else if (isNextPunctChar) {
          if (!(isLastWhiteSpace || isLastPunctChar)) {
            canOpen = false;
          }
        }
        if (isLastWhiteSpace) {
          canClose = false;
        } else if (isLastPunctChar) {
          if (!(isNextWhiteSpace || isNextPunctChar)) {
            canClose = false;
          }
        }
        if (nextChar === 34 && t[0] === '"') {
          if (lastChar >= 48 && lastChar <= 57) {
            canClose = canOpen = false;
          }
        }
        if (canOpen && canClose) {
          canOpen = isLastPunctChar;
          canClose = isNextPunctChar;
        }
        if (!canOpen && !canClose) {
          if (isSingle) {
            addReplacement(replacements, i, t.index, APOSTROPHE);
          }
          continue;
        }
        if (canClose) {
          j2 = isSingle ? heads.single : heads.double;
          if (j2 >= 0 && stack2[j2].level === thisLevel) {
            const item = stack2[j2];
            let openQuote;
            let closeQuote;
            if (isSingle) {
              openQuote = state.md.options.quotes[2];
              closeQuote = state.md.options.quotes[3];
            } else {
              openQuote = state.md.options.quotes[0];
              closeQuote = state.md.options.quotes[1];
            }
            addReplacement(replacements, i, t.index, closeQuote);
            addReplacement(replacements, item.tokenIdx, item.contentPos, openQuote);
            truncateStack(stack2, heads, j2);
            continue OUTER;
          }
        }
        if (canOpen) {
          if (stack2.length >= MAX_OPENERS) {
            return;
          }
          stack2.push({
            tokenIdx: i,
            contentPos: t.index,
            isSingleQuote: isSingle,
            level: thisLevel,
            // stack index of the previous opener of the same quote type, -1 if none
            prevSameQuoteIdx: isSingle ? heads.single : heads.double
          });
          if (isSingle) {
            heads.single = stack2.length - 1;
          } else {
            heads.double = stack2.length - 1;
          }
        } else if (canClose && isSingle) {
          addReplacement(replacements, i, t.index, APOSTROPHE);
        }
      }
  }
  Object.keys(replacements).forEach(function(tokenIdx) {
    tokens[tokenIdx].content = applyReplacements(tokens[tokenIdx].content, replacements[tokenIdx]);
  });
}
function smartquotes(state) {
  if (!state.md.options.typographer) {
    return;
  }
  for (let blkIdx = state.tokens.length - 1; blkIdx >= 0; blkIdx--) {
    if (state.tokens[blkIdx].type !== "inline" || !QUOTE_TEST_RE.test(state.tokens[blkIdx].content)) {
      continue;
    }
    process_inlines(state.tokens[blkIdx].children, state);
  }
}

// node_modules/markdown-it/lib/rules_core/text_join.mjs
function text_join(state) {
  let curr, last;
  const blockTokens = state.tokens;
  const l3 = blockTokens.length;
  for (let j2 = 0; j2 < l3; j2++) {
    if (blockTokens[j2].type !== "inline") continue;
    const tokens = blockTokens[j2].children;
    const max = tokens.length;
    for (curr = 0; curr < max; curr++) {
      if (tokens[curr].type === "text_special") {
        tokens[curr].type = "text";
      }
    }
    for (curr = last = 0; curr < max; curr++) {
      if (tokens[curr].type === "text" && curr + 1 < max && tokens[curr + 1].type === "text") {
        tokens[curr + 1].content = tokens[curr].content + tokens[curr + 1].content;
      } else {
        if (curr !== last) {
          tokens[last] = tokens[curr];
        }
        last++;
      }
    }
    if (curr !== last) {
      tokens.length = last;
    }
  }
}

// node_modules/markdown-it/lib/parser_core.mjs
var _rules = [
  ["normalize", normalize],
  ["block", block],
  ["inline", inline],
  ["linkify", linkify],
  ["replacements", replace],
  ["smartquotes", smartquotes],
  // `text_join` finds `text_special` tokens (for escape sequences)
  // and joins them with the rest of the text
  ["text_join", text_join]
];
function Core() {
  this.ruler = new ruler_default();
  for (let i = 0; i < _rules.length; i++) {
    this.ruler.push(_rules[i][0], _rules[i][1]);
  }
}
Core.prototype.process = function(state) {
  const rules = this.ruler.getRules("");
  for (let i = 0, l3 = rules.length; i < l3; i++) {
    rules[i](state);
  }
};
Core.prototype.State = state_core_default;
var parser_core_default = Core;

// node_modules/markdown-it/lib/rules_block/state_block.mjs
function StateBlock(src, md2, env, tokens) {
  this.src = src;
  this.md = md2;
  this.env = env;
  this.tokens = tokens;
  this.bMarks = [];
  this.eMarks = [];
  this.tShift = [];
  this.sCount = [];
  this.bsCount = [];
  this.blkIndent = 0;
  this.line = 0;
  this.lineMax = 0;
  this.tight = false;
  this.ddIndent = -1;
  this.listIndent = -1;
  this.parentType = "root";
  this.level = 0;
  const s = this.src;
  for (let start = 0, pos = 0, indent = 0, offset = 0, len = s.length, indent_found = false; pos < len; pos++) {
    const ch = s.charCodeAt(pos);
    if (!indent_found) {
      if (isSpace(ch)) {
        indent++;
        if (ch === 9) {
          offset += 4 - offset % 4;
        } else {
          offset++;
        }
        continue;
      } else {
        indent_found = true;
      }
    }
    if (ch === 10 || pos === len - 1) {
      if (ch !== 10) {
        pos++;
      }
      this.bMarks.push(start);
      this.eMarks.push(pos);
      this.tShift.push(indent);
      this.sCount.push(offset);
      this.bsCount.push(0);
      indent_found = false;
      indent = 0;
      offset = 0;
      start = pos + 1;
    }
  }
  this.bMarks.push(s.length);
  this.eMarks.push(s.length);
  this.tShift.push(0);
  this.sCount.push(0);
  this.bsCount.push(0);
  this.lineMax = this.bMarks.length - 1;
}
StateBlock.prototype.push = function(type, tag, nesting) {
  const token = new token_default(type, tag, nesting);
  token.block = true;
  if (nesting < 0) this.level--;
  token.level = this.level;
  if (nesting > 0) this.level++;
  this.tokens.push(token);
  return token;
};
StateBlock.prototype.isEmpty = function isEmpty(line) {
  return this.bMarks[line] + this.tShift[line] >= this.eMarks[line];
};
StateBlock.prototype.skipEmptyLines = function skipEmptyLines(from) {
  for (let max = this.lineMax; from < max; from++) {
    if (this.bMarks[from] + this.tShift[from] < this.eMarks[from]) {
      break;
    }
  }
  return from;
};
StateBlock.prototype.skipSpaces = function skipSpaces(pos) {
  for (let max = this.src.length; pos < max; pos++) {
    const ch = this.src.charCodeAt(pos);
    if (!isSpace(ch)) {
      break;
    }
  }
  return pos;
};
StateBlock.prototype.skipSpacesBack = function skipSpacesBack(pos, min) {
  if (pos <= min) {
    return pos;
  }
  while (pos > min) {
    if (!isSpace(this.src.charCodeAt(--pos))) {
      return pos + 1;
    }
  }
  return pos;
};
StateBlock.prototype.skipChars = function skipChars(pos, code2) {
  for (let max = this.src.length; pos < max; pos++) {
    if (this.src.charCodeAt(pos) !== code2) {
      break;
    }
  }
  return pos;
};
StateBlock.prototype.skipCharsBack = function skipCharsBack(pos, code2, min) {
  if (pos <= min) {
    return pos;
  }
  while (pos > min) {
    if (code2 !== this.src.charCodeAt(--pos)) {
      return pos + 1;
    }
  }
  return pos;
};
StateBlock.prototype.getLines = function getLines(begin, end, indent, keepLastLF) {
  if (begin >= end) {
    return "";
  }
  const queue2 = new Array(end - begin);
  for (let i = 0, line = begin; line < end; line++, i++) {
    let lineIndent = 0;
    const lineStart = this.bMarks[line];
    let first = lineStart;
    let last;
    if (line + 1 < end || keepLastLF) {
      last = this.eMarks[line] + 1;
    } else {
      last = this.eMarks[line];
    }
    while (first < last && lineIndent < indent) {
      const ch = this.src.charCodeAt(first);
      if (isSpace(ch)) {
        if (ch === 9) {
          lineIndent += 4 - (lineIndent + this.bsCount[line]) % 4;
        } else {
          lineIndent++;
        }
      } else if (first - lineStart < this.tShift[line]) {
        lineIndent++;
      } else {
        break;
      }
      first++;
    }
    if (lineIndent > indent) {
      queue2[i] = new Array(lineIndent - indent + 1).join(" ") + this.src.slice(first, last);
    } else {
      queue2[i] = this.src.slice(first, last);
    }
  }
  return queue2.join("");
};
StateBlock.prototype.Token = token_default;
var state_block_default = StateBlock;

// node_modules/markdown-it/lib/rules_block/table.mjs
var MAX_AUTOCOMPLETED_CELLS = 65536;
function getLine(state, line) {
  const pos = state.bMarks[line] + state.tShift[line];
  const max = state.eMarks[line];
  return state.src.slice(pos, max);
}
function escapedSplit(str) {
  const result = [];
  const max = str.length;
  let pos = 0;
  let ch = str.charCodeAt(pos);
  let isEscaped = false;
  let lastPos = 0;
  let current = "";
  while (pos < max) {
    if (ch === 124) {
      if (!isEscaped) {
        result.push(current + str.substring(lastPos, pos));
        current = "";
        lastPos = pos + 1;
      } else {
        current += str.substring(lastPos, pos - 1);
        lastPos = pos;
      }
    }
    isEscaped = ch === 92;
    pos++;
    ch = str.charCodeAt(pos);
  }
  result.push(current + str.substring(lastPos));
  return result;
}
function table(state, startLine, endLine, silent) {
  if (startLine + 2 > endLine) {
    return false;
  }
  let nextLine = startLine + 1;
  if (state.sCount[nextLine] < state.blkIndent) {
    return false;
  }
  if (state.sCount[nextLine] - state.blkIndent >= 4) {
    return false;
  }
  let pos = state.bMarks[nextLine] + state.tShift[nextLine];
  if (pos >= state.eMarks[nextLine]) {
    return false;
  }
  const firstCh = state.src.charCodeAt(pos++);
  if (firstCh !== 124 && firstCh !== 45 && firstCh !== 58) {
    return false;
  }
  if (pos >= state.eMarks[nextLine]) {
    return false;
  }
  const secondCh = state.src.charCodeAt(pos++);
  if (secondCh !== 124 && secondCh !== 45 && secondCh !== 58 && !isSpace(secondCh)) {
    return false;
  }
  if (firstCh === 45 && isSpace(secondCh)) {
    return false;
  }
  while (pos < state.eMarks[nextLine]) {
    const ch = state.src.charCodeAt(pos);
    if (ch !== 124 && ch !== 45 && ch !== 58 && !isSpace(ch)) {
      return false;
    }
    pos++;
  }
  let lineText = getLine(state, startLine + 1);
  let columns = lineText.split("|");
  const aligns = [];
  for (let i = 0; i < columns.length; i++) {
    const t = columns[i].trim();
    if (!t) {
      if (i === 0 || i === columns.length - 1) {
        continue;
      } else {
        return false;
      }
    }
    if (!/^:?-+:?$/.test(t)) {
      return false;
    }
    if (t.charCodeAt(t.length - 1) === 58) {
      aligns.push(t.charCodeAt(0) === 58 ? "center" : "right");
    } else if (t.charCodeAt(0) === 58) {
      aligns.push("left");
    } else {
      aligns.push("");
    }
  }
  lineText = getLine(state, startLine).trim();
  if (lineText.indexOf("|") === -1) {
    return false;
  }
  if (state.sCount[startLine] - state.blkIndent >= 4) {
    return false;
  }
  columns = escapedSplit(lineText);
  if (columns.length && columns[0] === "") columns.shift();
  if (columns.length && columns[columns.length - 1] === "") columns.pop();
  const columnCount = columns.length;
  if (columnCount === 0 || columnCount !== aligns.length) {
    return false;
  }
  if (silent) {
    return true;
  }
  const oldParentType = state.parentType;
  state.parentType = "table";
  const terminatorRules = state.md.block.ruler.getRules("blockquote");
  const token_to = state.push("table_open", "table", 1);
  const tableLines = [startLine, 0];
  token_to.map = tableLines;
  const token_tho = state.push("thead_open", "thead", 1);
  token_tho.map = [startLine, startLine + 1];
  const token_htro = state.push("tr_open", "tr", 1);
  token_htro.map = [startLine, startLine + 1];
  for (let i = 0; i < columns.length; i++) {
    const token_ho = state.push("th_open", "th", 1);
    if (aligns[i]) {
      token_ho.attrs = [["style", "text-align:" + aligns[i]]];
    }
    const token_il = state.push("inline", "", 0);
    token_il.content = columns[i].trim();
    token_il.children = [];
    state.push("th_close", "th", -1);
  }
  state.push("tr_close", "tr", -1);
  state.push("thead_close", "thead", -1);
  let tbodyLines;
  let autocompletedCells = 0;
  for (nextLine = startLine + 2; nextLine < endLine; nextLine++) {
    if (state.sCount[nextLine] < state.blkIndent) {
      break;
    }
    let terminate = false;
    for (let i = 0, l3 = terminatorRules.length; i < l3; i++) {
      if (terminatorRules[i](state, nextLine, endLine, true)) {
        terminate = true;
        break;
      }
    }
    if (terminate) {
      break;
    }
    lineText = getLine(state, nextLine).trim();
    if (!lineText) {
      break;
    }
    if (state.sCount[nextLine] - state.blkIndent >= 4) {
      break;
    }
    columns = escapedSplit(lineText);
    if (columns.length && columns[0] === "") columns.shift();
    if (columns.length && columns[columns.length - 1] === "") columns.pop();
    autocompletedCells += columnCount - columns.length;
    if (autocompletedCells > MAX_AUTOCOMPLETED_CELLS) {
      break;
    }
    if (nextLine === startLine + 2) {
      const token_tbo = state.push("tbody_open", "tbody", 1);
      token_tbo.map = tbodyLines = [startLine + 2, 0];
    }
    const token_tro = state.push("tr_open", "tr", 1);
    token_tro.map = [nextLine, nextLine + 1];
    for (let i = 0; i < columnCount; i++) {
      const token_tdo = state.push("td_open", "td", 1);
      if (aligns[i]) {
        token_tdo.attrs = [["style", "text-align:" + aligns[i]]];
      }
      const token_il = state.push("inline", "", 0);
      token_il.content = columns[i] ? columns[i].trim() : "";
      token_il.children = [];
      state.push("td_close", "td", -1);
    }
    state.push("tr_close", "tr", -1);
  }
  if (tbodyLines) {
    state.push("tbody_close", "tbody", -1);
    tbodyLines[1] = nextLine;
  }
  state.push("table_close", "table", -1);
  tableLines[1] = nextLine;
  state.parentType = oldParentType;
  state.line = nextLine;
  return true;
}

// node_modules/markdown-it/lib/rules_block/code.mjs
function code(state, startLine, endLine) {
  if (state.sCount[startLine] - state.blkIndent < 4) {
    return false;
  }
  let nextLine = startLine + 1;
  let last = nextLine;
  while (nextLine < endLine) {
    if (state.isEmpty(nextLine)) {
      nextLine++;
      continue;
    }
    if (state.sCount[nextLine] - state.blkIndent >= 4) {
      nextLine++;
      last = nextLine;
      continue;
    }
    break;
  }
  state.line = last;
  const token = state.push("code_block", "code", 0);
  token.content = state.getLines(startLine, last, 4 + state.blkIndent, false) + "\n";
  token.map = [startLine, state.line];
  return true;
}

// node_modules/markdown-it/lib/rules_block/fence.mjs
function fence(state, startLine, endLine, silent) {
  let pos = state.bMarks[startLine] + state.tShift[startLine];
  let max = state.eMarks[startLine];
  if (state.sCount[startLine] - state.blkIndent >= 4) {
    return false;
  }
  if (pos + 3 > max) {
    return false;
  }
  const marker = state.src.charCodeAt(pos);
  if (marker !== 126 && marker !== 96) {
    return false;
  }
  let mem = pos;
  pos = state.skipChars(pos, marker);
  let len = pos - mem;
  if (len < 3) {
    return false;
  }
  const markup = state.src.slice(mem, pos);
  const params = state.src.slice(pos, max);
  if (marker === 96) {
    if (params.indexOf(String.fromCharCode(marker)) >= 0) {
      return false;
    }
  }
  if (silent) {
    return true;
  }
  let nextLine = startLine;
  let haveEndMarker = false;
  for (; ; ) {
    nextLine++;
    if (nextLine >= endLine) {
      break;
    }
    pos = mem = state.bMarks[nextLine] + state.tShift[nextLine];
    max = state.eMarks[nextLine];
    if (pos < max && state.sCount[nextLine] < state.blkIndent) {
      break;
    }
    if (state.src.charCodeAt(pos) !== marker) {
      continue;
    }
    if (state.sCount[nextLine] - state.blkIndent >= 4) {
      continue;
    }
    pos = state.skipChars(pos, marker);
    if (pos - mem < len) {
      continue;
    }
    pos = state.skipSpaces(pos);
    if (pos < max) {
      continue;
    }
    haveEndMarker = true;
    break;
  }
  len = state.sCount[startLine];
  state.line = nextLine + (haveEndMarker ? 1 : 0);
  const token = state.push("fence", "code", 0);
  token.info = params;
  token.content = state.getLines(startLine + 1, nextLine, len, true);
  token.markup = markup;
  token.map = [startLine, state.line];
  return true;
}

// node_modules/markdown-it/lib/rules_block/blockquote.mjs
function blockquote(state, startLine, endLine, silent) {
  let pos = state.bMarks[startLine] + state.tShift[startLine];
  let max = state.eMarks[startLine];
  const oldLineMax = state.lineMax;
  if (state.sCount[startLine] - state.blkIndent >= 4) {
    return false;
  }
  if (state.src.charCodeAt(pos) !== 62) {
    return false;
  }
  if (silent) {
    return true;
  }
  const oldBMarks = [];
  const oldBSCount = [];
  const oldSCount = [];
  const oldTShift = [];
  const terminatorRules = state.md.block.ruler.getRules("blockquote");
  const oldParentType = state.parentType;
  state.parentType = "blockquote";
  let lastLineEmpty = false;
  let nextLine;
  for (nextLine = startLine; nextLine < endLine; nextLine++) {
    const isOutdented = state.sCount[nextLine] < state.blkIndent;
    pos = state.bMarks[nextLine] + state.tShift[nextLine];
    max = state.eMarks[nextLine];
    if (pos >= max) {
      break;
    }
    if (state.src.charCodeAt(pos++) === 62 && !isOutdented) {
      let initial = state.sCount[nextLine] + 1;
      let spaceAfterMarker;
      let adjustTab;
      if (state.src.charCodeAt(pos) === 32) {
        pos++;
        initial++;
        adjustTab = false;
        spaceAfterMarker = true;
      } else if (state.src.charCodeAt(pos) === 9) {
        spaceAfterMarker = true;
        if ((state.bsCount[nextLine] + initial) % 4 === 3) {
          pos++;
          initial++;
          adjustTab = false;
        } else {
          adjustTab = true;
        }
      } else {
        spaceAfterMarker = false;
      }
      let offset = initial;
      oldBMarks.push(state.bMarks[nextLine]);
      state.bMarks[nextLine] = pos;
      while (pos < max) {
        const ch = state.src.charCodeAt(pos);
        if (isSpace(ch)) {
          if (ch === 9) {
            offset += 4 - (offset + state.bsCount[nextLine] + (adjustTab ? 1 : 0)) % 4;
          } else {
            offset++;
          }
        } else {
          break;
        }
        pos++;
      }
      lastLineEmpty = pos >= max;
      oldBSCount.push(state.bsCount[nextLine]);
      state.bsCount[nextLine] = state.sCount[nextLine] + 1 + (spaceAfterMarker ? 1 : 0);
      oldSCount.push(state.sCount[nextLine]);
      state.sCount[nextLine] = offset - initial;
      oldTShift.push(state.tShift[nextLine]);
      state.tShift[nextLine] = pos - state.bMarks[nextLine];
      continue;
    }
    if (lastLineEmpty) {
      break;
    }
    let terminate = false;
    for (let i = 0, l3 = terminatorRules.length; i < l3; i++) {
      if (terminatorRules[i](state, nextLine, endLine, true)) {
        terminate = true;
        break;
      }
    }
    if (terminate) {
      state.lineMax = nextLine;
      if (state.blkIndent !== 0) {
        oldBMarks.push(state.bMarks[nextLine]);
        oldBSCount.push(state.bsCount[nextLine]);
        oldTShift.push(state.tShift[nextLine]);
        oldSCount.push(state.sCount[nextLine]);
        state.sCount[nextLine] -= state.blkIndent;
      }
      break;
    }
    oldBMarks.push(state.bMarks[nextLine]);
    oldBSCount.push(state.bsCount[nextLine]);
    oldTShift.push(state.tShift[nextLine]);
    oldSCount.push(state.sCount[nextLine]);
    state.sCount[nextLine] = -1;
  }
  const oldIndent = state.blkIndent;
  state.blkIndent = 0;
  const token_o = state.push("blockquote_open", "blockquote", 1);
  token_o.markup = ">";
  const lines = [startLine, 0];
  token_o.map = lines;
  state.md.block.tokenize(state, startLine, nextLine);
  const token_c = state.push("blockquote_close", "blockquote", -1);
  token_c.markup = ">";
  state.lineMax = oldLineMax;
  state.parentType = oldParentType;
  lines[1] = state.line;
  for (let i = 0; i < oldTShift.length; i++) {
    state.bMarks[i + startLine] = oldBMarks[i];
    state.tShift[i + startLine] = oldTShift[i];
    state.sCount[i + startLine] = oldSCount[i];
    state.bsCount[i + startLine] = oldBSCount[i];
  }
  state.blkIndent = oldIndent;
  return true;
}

// node_modules/markdown-it/lib/rules_block/hr.mjs
function hr(state, startLine, endLine, silent) {
  const max = state.eMarks[startLine];
  if (state.sCount[startLine] - state.blkIndent >= 4) {
    return false;
  }
  let pos = state.bMarks[startLine] + state.tShift[startLine];
  const marker = state.src.charCodeAt(pos++);
  if (marker !== 42 && marker !== 45 && marker !== 95) {
    return false;
  }
  let cnt = 1;
  while (pos < max) {
    const ch = state.src.charCodeAt(pos++);
    if (ch !== marker && !isSpace(ch)) {
      return false;
    }
    if (ch === marker) {
      cnt++;
    }
  }
  if (cnt < 3) {
    return false;
  }
  if (silent) {
    return true;
  }
  state.line = startLine + 1;
  const token = state.push("hr", "hr", 0);
  token.map = [startLine, state.line];
  token.markup = Array(cnt + 1).join(String.fromCharCode(marker));
  return true;
}

// node_modules/markdown-it/lib/rules_block/list.mjs
function skipBulletListMarker(state, startLine) {
  const max = state.eMarks[startLine];
  let pos = state.bMarks[startLine] + state.tShift[startLine];
  const marker = state.src.charCodeAt(pos++);
  if (marker !== 42 && marker !== 45 && marker !== 43) {
    return -1;
  }
  if (pos < max) {
    const ch = state.src.charCodeAt(pos);
    if (!isSpace(ch)) {
      return -1;
    }
  }
  return pos;
}
function skipOrderedListMarker(state, startLine) {
  const start = state.bMarks[startLine] + state.tShift[startLine];
  const max = state.eMarks[startLine];
  let pos = start;
  if (pos + 1 >= max) {
    return -1;
  }
  let ch = state.src.charCodeAt(pos++);
  if (ch < 48 || ch > 57) {
    return -1;
  }
  for (; ; ) {
    if (pos >= max) {
      return -1;
    }
    ch = state.src.charCodeAt(pos++);
    if (ch >= 48 && ch <= 57) {
      if (pos - start >= 10) {
        return -1;
      }
      continue;
    }
    if (ch === 41 || ch === 46) {
      break;
    }
    return -1;
  }
  if (pos < max) {
    ch = state.src.charCodeAt(pos);
    if (!isSpace(ch)) {
      return -1;
    }
  }
  return pos;
}
function markTightParagraphs(state, idx) {
  const level = state.level + 2;
  for (let i = idx + 2, l3 = state.tokens.length - 2; i < l3; i++) {
    if (state.tokens[i].level === level && state.tokens[i].type === "paragraph_open") {
      state.tokens[i + 2].hidden = true;
      state.tokens[i].hidden = true;
      i += 2;
    }
  }
}
function list(state, startLine, endLine, silent) {
  let max, pos, start, token;
  let nextLine = startLine;
  let tight = true;
  if (state.sCount[nextLine] - state.blkIndent >= 4) {
    return false;
  }
  if (state.listIndent >= 0 && state.sCount[nextLine] - state.listIndent >= 4 && state.sCount[nextLine] < state.blkIndent) {
    return false;
  }
  let isTerminatingParagraph = false;
  if (silent && state.parentType === "paragraph") {
    if (state.sCount[nextLine] >= state.blkIndent) {
      isTerminatingParagraph = true;
    }
  }
  let isOrdered;
  let markerValue;
  let posAfterMarker;
  if ((posAfterMarker = skipOrderedListMarker(state, nextLine)) >= 0) {
    isOrdered = true;
    start = state.bMarks[nextLine] + state.tShift[nextLine];
    markerValue = Number(state.src.slice(start, posAfterMarker - 1));
    if (isTerminatingParagraph && markerValue !== 1) return false;
  } else if ((posAfterMarker = skipBulletListMarker(state, nextLine)) >= 0) {
    isOrdered = false;
  } else {
    return false;
  }
  if (isTerminatingParagraph) {
    if (state.skipSpaces(posAfterMarker) >= state.eMarks[nextLine]) return false;
  }
  if (silent) {
    return true;
  }
  const markerCharCode = state.src.charCodeAt(posAfterMarker - 1);
  const listTokIdx = state.tokens.length;
  if (isOrdered) {
    token = state.push("ordered_list_open", "ol", 1);
    if (markerValue !== 1) {
      token.attrs = [["start", markerValue]];
    }
  } else {
    token = state.push("bullet_list_open", "ul", 1);
  }
  const listLines = [nextLine, 0];
  token.map = listLines;
  token.markup = String.fromCharCode(markerCharCode);
  let prevEmptyEnd = false;
  const terminatorRules = state.md.block.ruler.getRules("list");
  const oldParentType = state.parentType;
  state.parentType = "list";
  while (nextLine < endLine) {
    pos = posAfterMarker;
    max = state.eMarks[nextLine];
    const initial = state.sCount[nextLine] + posAfterMarker - (state.bMarks[nextLine] + state.tShift[nextLine]);
    let offset = initial;
    while (pos < max) {
      const ch = state.src.charCodeAt(pos);
      if (ch === 9) {
        offset += 4 - (offset + state.bsCount[nextLine]) % 4;
      } else if (ch === 32) {
        offset++;
      } else {
        break;
      }
      pos++;
    }
    const contentStart = pos;
    let indentAfterMarker;
    if (contentStart >= max) {
      indentAfterMarker = 1;
    } else {
      indentAfterMarker = offset - initial;
    }
    if (indentAfterMarker > 4) {
      indentAfterMarker = 1;
    }
    const indent = initial + indentAfterMarker;
    token = state.push("list_item_open", "li", 1);
    token.markup = String.fromCharCode(markerCharCode);
    const itemLines = [nextLine, 0];
    token.map = itemLines;
    if (isOrdered) {
      token.info = state.src.slice(start, posAfterMarker - 1);
    }
    const oldTight = state.tight;
    const oldTShift = state.tShift[nextLine];
    const oldSCount = state.sCount[nextLine];
    const oldListIndent = state.listIndent;
    state.listIndent = state.blkIndent;
    state.blkIndent = indent;
    state.tight = true;
    state.tShift[nextLine] = contentStart - state.bMarks[nextLine];
    state.sCount[nextLine] = offset;
    if (contentStart >= max && state.isEmpty(nextLine + 1)) {
      state.line = Math.min(state.line + 2, endLine);
    } else {
      state.md.block.tokenize(state, nextLine, endLine, true);
    }
    if (!state.tight || prevEmptyEnd) {
      tight = false;
    }
    prevEmptyEnd = state.line - nextLine > 1 && state.isEmpty(state.line - 1);
    state.blkIndent = state.listIndent;
    state.listIndent = oldListIndent;
    state.tShift[nextLine] = oldTShift;
    state.sCount[nextLine] = oldSCount;
    state.tight = oldTight;
    token = state.push("list_item_close", "li", -1);
    token.markup = String.fromCharCode(markerCharCode);
    nextLine = state.line;
    itemLines[1] = nextLine;
    if (nextLine >= endLine) {
      break;
    }
    if (state.sCount[nextLine] < state.blkIndent) {
      break;
    }
    if (state.sCount[nextLine] - state.blkIndent >= 4) {
      break;
    }
    let terminate = false;
    for (let i = 0, l3 = terminatorRules.length; i < l3; i++) {
      if (terminatorRules[i](state, nextLine, endLine, true)) {
        terminate = true;
        break;
      }
    }
    if (terminate) {
      break;
    }
    if (isOrdered) {
      posAfterMarker = skipOrderedListMarker(state, nextLine);
      if (posAfterMarker < 0) {
        break;
      }
      start = state.bMarks[nextLine] + state.tShift[nextLine];
    } else {
      posAfterMarker = skipBulletListMarker(state, nextLine);
      if (posAfterMarker < 0) {
        break;
      }
    }
    if (markerCharCode !== state.src.charCodeAt(posAfterMarker - 1)) {
      break;
    }
  }
  if (isOrdered) {
    token = state.push("ordered_list_close", "ol", -1);
  } else {
    token = state.push("bullet_list_close", "ul", -1);
  }
  token.markup = String.fromCharCode(markerCharCode);
  listLines[1] = nextLine;
  state.line = nextLine;
  state.parentType = oldParentType;
  if (tight) {
    markTightParagraphs(state, listTokIdx);
  }
  return true;
}

// node_modules/markdown-it/lib/rules_block/reference.mjs
var MAX_LABEL_LENGTH = 999;
function countCodePoints(str) {
  let length = str.length;
  for (let i = 0; i < str.length - 1; i++) {
    const high = str.charCodeAt(i);
    if (high < 55296 || high > 56319) {
      continue;
    }
    const low = str.charCodeAt(i + 1);
    if (low >= 56320 && low <= 57343) {
      length--;
      i++;
    }
  }
  return length;
}
function lineEnd(state, line) {
  return Math.min(state.eMarks[line] + 1, state.src.length);
}
function getNextLinePos(state, nextLine) {
  const endLine = state.lineMax;
  if (nextLine >= endLine || state.isEmpty(nextLine)) {
    return -1;
  }
  let isContinuation = false;
  if (state.sCount[nextLine] - state.blkIndent > 3) {
    isContinuation = true;
  }
  if (state.sCount[nextLine] < 0) {
    isContinuation = true;
  }
  if (!isContinuation) {
    const terminatorRules = state.md.block.ruler.getRules("reference");
    const oldParentType = state.parentType;
    state.parentType = "reference";
    let terminate = false;
    for (let i = 0, l3 = terminatorRules.length; i < l3; i++) {
      if (terminatorRules[i](state, nextLine, endLine, true)) {
        terminate = true;
        break;
      }
    }
    state.parentType = oldParentType;
    if (terminate) {
      return -1;
    }
  }
  return state.bMarks[nextLine] + state.tShift[nextLine];
}
function reference(state, startLine, _endLine, silent) {
  const src = state.src;
  let pos = state.bMarks[startLine] + state.tShift[startLine];
  let nextLine = startLine + 1;
  if (state.sCount[startLine] - state.blkIndent >= 4) {
    return false;
  }
  if (src.charCodeAt(pos) !== 91) {
    return false;
  }
  let max = lineEnd(state, startLine);
  let rawLabel = "";
  let labelEnd = -1;
  let segmentStart = ++pos;
  while (pos < max) {
    if (rawLabel.length + pos - segmentStart > MAX_LABEL_LENGTH * 2) {
      return false;
    }
    let ch = src.charCodeAt(pos);
    if (ch === 91) {
      return false;
    }
    if (ch === 93) {
      labelEnd = pos;
      break;
    }
    if (ch === 92) {
      ch = src.charCodeAt(++pos);
    }
    if (ch === 10 && pos < max) {
      const nextPos = getNextLinePos(state, nextLine);
      if (nextPos < 0) {
        return false;
      }
      rawLabel += src.slice(segmentStart, max);
      pos = segmentStart = nextPos;
      max = lineEnd(state, nextLine++);
      continue;
    }
    pos++;
  }
  if (labelEnd < 0 || src.charCodeAt(labelEnd + 1) !== 58) {
    return false;
  }
  rawLabel += src.slice(segmentStart, labelEnd);
  if (rawLabel.length > MAX_LABEL_LENGTH && countCodePoints(rawLabel) > MAX_LABEL_LENGTH) {
    return false;
  }
  pos = labelEnd + 2;
  while (pos < max) {
    const ch = src.charCodeAt(pos);
    if (ch === 10) {
      const nextPos = getNextLinePos(state, nextLine);
      if (nextPos < 0) {
        break;
      }
      pos = nextPos;
      max = lineEnd(state, nextLine++);
    } else if (isSpace(ch)) {
      pos++;
    } else {
      break;
    }
  }
  const destRes = state.md.helpers.parseLinkDestination(src, pos, max);
  if (!destRes.ok) {
    return false;
  }
  const href = state.md.normalizeLink(destRes.str);
  if (!state.md.validateLink(href)) {
    return false;
  }
  pos = destRes.pos;
  const destEndPos = pos;
  const destEndMax = max;
  const destEndLineNo = nextLine;
  while (pos < max) {
    const ch = src.charCodeAt(pos);
    if (ch === 10) {
      const nextPos = getNextLinePos(state, nextLine);
      if (nextPos < 0) {
        break;
      }
      pos = nextPos;
      max = lineEnd(state, nextLine++);
    } else if (isSpace(ch)) {
      pos++;
    } else {
      break;
    }
  }
  const titleStart = pos;
  let titleRes = state.md.helpers.parseLinkTitle(src, pos, max);
  while (titleRes.can_continue) {
    const nextPos = getNextLinePos(state, nextLine);
    if (nextPos < 0) break;
    pos = nextPos;
    max = lineEnd(state, nextLine++);
    titleRes = state.md.helpers.parseLinkTitle(src, pos, max, titleRes);
  }
  let title;
  if (titleStart !== destEndPos && titleRes.ok) {
    title = titleRes.str;
    pos = titleRes.pos;
  } else {
    title = "";
    pos = destEndPos;
    max = destEndMax;
    nextLine = destEndLineNo;
  }
  while (pos < max) {
    const ch = src.charCodeAt(pos);
    if (!isSpace(ch)) {
      break;
    }
    pos++;
  }
  if (pos < max && src.charCodeAt(pos) !== 10) {
    if (title) {
      title = "";
      pos = destEndPos;
      max = destEndMax;
      nextLine = destEndLineNo;
      while (pos < max) {
        const ch = src.charCodeAt(pos);
        if (!isSpace(ch)) {
          break;
        }
        pos++;
      }
    }
  }
  if (pos < max && src.charCodeAt(pos) !== 10) {
    return false;
  }
  const label = normalizeReference(rawLabel);
  if (!label) {
    return false;
  }
  if (silent) {
    return true;
  }
  if (typeof state.env.references === "undefined") {
    state.env.references = {};
  }
  if (typeof state.env.references[label] === "undefined") {
    state.env.references[label] = { title, href };
  }
  state.line = nextLine;
  return true;
}

// node_modules/markdown-it/lib/common/html_blocks.mjs
var html_blocks_default = [
  "address",
  "article",
  "aside",
  "base",
  "basefont",
  "blockquote",
  "body",
  "caption",
  "center",
  "col",
  "colgroup",
  "dd",
  "details",
  "dialog",
  "dir",
  "div",
  "dl",
  "dt",
  "fieldset",
  "figcaption",
  "figure",
  "footer",
  "form",
  "frame",
  "frameset",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "head",
  "header",
  "hr",
  "html",
  "iframe",
  "legend",
  "li",
  "link",
  "main",
  "menu",
  "menuitem",
  "nav",
  "noframes",
  "ol",
  "optgroup",
  "option",
  "p",
  "param",
  "search",
  "section",
  "summary",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "title",
  "tr",
  "track",
  "ul"
];

// node_modules/markdown-it/lib/common/html_re.mjs
var attr_name = "[a-zA-Z_:][a-zA-Z0-9:._-]*";
var unquoted = "[^\"'=<>`\\x00-\\x20]+";
var single_quoted = "'[^']*'";
var double_quoted = '"[^"]*"';
var attr_value = "(?:" + unquoted + "|" + single_quoted + "|" + double_quoted + ")";
var attribute = "(?:\\s+" + attr_name + "(?:\\s*=\\s*" + attr_value + ")?)";
var open_tag = "<[A-Za-z][A-Za-z0-9\\-]*" + attribute + "*\\s*\\/?>";
var close_tag = "<\\/[A-Za-z][A-Za-z0-9\\-]*\\s*>";
var comment = "<!---?>|<!--(?:[^-]|-[^-]|--[^>])*-->";
var processing = "<[?][\\s\\S]*?[?]>";
var declaration = "<![A-Za-z][^>]*>";
var cdata = "<!\\[CDATA\\[[\\s\\S]*?\\]\\]>";
var HTML_TAG_RE = new RegExp("^(?:" + open_tag + "|" + close_tag + "|" + comment + "|" + processing + "|" + declaration + "|" + cdata + ")");
var HTML_OPEN_CLOSE_TAG_RE = new RegExp("^(?:" + open_tag + "|" + close_tag + ")");

// node_modules/markdown-it/lib/rules_block/html_block.mjs
var HTML_SEQUENCES = [
  [/^<(script|pre|style|textarea)(?=(\s|>|$))/i, /<\/(script|pre|style|textarea)>/i, true],
  [/^<!--/, /-->/, true],
  [/^<\?/, /\?>/, true],
  [/^<![A-Za-z]/, />/, true],
  [/^<!\[CDATA\[/, /\]\]>/, true],
  [new RegExp("^</?(" + html_blocks_default.join("|") + ")(?=(\\s|/?>|$))", "i"), /^$/, true],
  [new RegExp(HTML_OPEN_CLOSE_TAG_RE.source + "\\s*$"), /^$/, false]
];
function html_block(state, startLine, endLine, silent) {
  let pos = state.bMarks[startLine] + state.tShift[startLine];
  let max = state.eMarks[startLine];
  if (state.sCount[startLine] - state.blkIndent >= 4) {
    return false;
  }
  if (!state.md.options.html) {
    return false;
  }
  if (state.src.charCodeAt(pos) !== 60) {
    return false;
  }
  let lineText = state.src.slice(pos, max);
  let i = 0;
  for (; i < HTML_SEQUENCES.length; i++) {
    if (HTML_SEQUENCES[i][0].test(lineText)) {
      break;
    }
  }
  if (i === HTML_SEQUENCES.length) {
    return false;
  }
  if (silent) {
    return HTML_SEQUENCES[i][2];
  }
  let nextLine = startLine + 1;
  const endsOnBlankLine = HTML_SEQUENCES[i][1].test("");
  if (!HTML_SEQUENCES[i][1].test(lineText)) {
    for (; nextLine < endLine; nextLine++) {
      if (state.sCount[nextLine] < state.blkIndent) {
        if (endsOnBlankLine || !state.isEmpty(nextLine)) {
          break;
        }
      }
      pos = state.bMarks[nextLine] + state.tShift[nextLine];
      max = state.eMarks[nextLine];
      lineText = state.src.slice(pos, max);
      if (HTML_SEQUENCES[i][1].test(lineText)) {
        if (lineText.length !== 0) {
          nextLine++;
        }
        break;
      }
    }
  }
  state.line = nextLine;
  const token = state.push("html_block", "", 0);
  token.map = [startLine, nextLine];
  token.content = state.getLines(startLine, nextLine, state.blkIndent, true);
  return true;
}

// node_modules/markdown-it/lib/rules_block/heading.mjs
function heading(state, startLine, endLine, silent) {
  let pos = state.bMarks[startLine] + state.tShift[startLine];
  let max = state.eMarks[startLine];
  if (state.sCount[startLine] - state.blkIndent >= 4) {
    return false;
  }
  let ch = state.src.charCodeAt(pos);
  if (ch !== 35 || pos >= max) {
    return false;
  }
  let level = 1;
  ch = state.src.charCodeAt(++pos);
  while (ch === 35 && pos < max && level <= 6) {
    level++;
    ch = state.src.charCodeAt(++pos);
  }
  if (level > 6 || pos < max && !isSpace(ch)) {
    return false;
  }
  if (silent) {
    return true;
  }
  max = state.skipSpacesBack(max, pos);
  const tmp = state.skipCharsBack(max, 35, pos);
  if (tmp > pos && isSpace(state.src.charCodeAt(tmp - 1))) {
    max = tmp;
  }
  state.line = startLine + 1;
  const token_o = state.push("heading_open", "h" + String(level), 1);
  token_o.markup = "########".slice(0, level);
  token_o.map = [startLine, state.line];
  const token_i = state.push("inline", "", 0);
  token_i.content = asciiTrim(state.src.slice(pos, max));
  token_i.map = [startLine, state.line];
  token_i.children = [];
  const token_c = state.push("heading_close", "h" + String(level), -1);
  token_c.markup = "########".slice(0, level);
  return true;
}

// node_modules/markdown-it/lib/rules_block/lheading.mjs
function lheading(state, startLine, endLine) {
  const terminatorRules = state.md.block.ruler.getRules("paragraph");
  if (state.sCount[startLine] - state.blkIndent >= 4) {
    return false;
  }
  const oldParentType = state.parentType;
  state.parentType = "paragraph";
  let level = 0;
  let marker;
  let nextLine = startLine + 1;
  for (; nextLine < endLine && !state.isEmpty(nextLine); nextLine++) {
    if (state.sCount[nextLine] - state.blkIndent > 3) {
      continue;
    }
    if (state.sCount[nextLine] >= state.blkIndent) {
      let pos = state.bMarks[nextLine] + state.tShift[nextLine];
      const max = state.eMarks[nextLine];
      if (pos < max) {
        marker = state.src.charCodeAt(pos);
        if (marker === 45 || marker === 61) {
          pos = state.skipChars(pos, marker);
          pos = state.skipSpaces(pos);
          if (pos >= max) {
            level = marker === 61 ? 1 : 2;
            break;
          }
        }
      }
    }
    if (state.sCount[nextLine] < 0) {
      continue;
    }
    let terminate = false;
    for (let i = 0, l3 = terminatorRules.length; i < l3; i++) {
      if (terminatorRules[i](state, nextLine, endLine, true)) {
        terminate = true;
        break;
      }
    }
    if (terminate) {
      break;
    }
  }
  if (!level) {
    state.parentType = oldParentType;
    return false;
  }
  const content = asciiTrim(state.getLines(startLine, nextLine, state.blkIndent, false));
  state.line = nextLine + 1;
  const token_o = state.push("heading_open", "h" + String(level), 1);
  token_o.markup = String.fromCharCode(marker);
  token_o.map = [startLine, state.line];
  const token_i = state.push("inline", "", 0);
  token_i.content = content;
  token_i.map = [startLine, state.line - 1];
  token_i.children = [];
  const token_c = state.push("heading_close", "h" + String(level), -1);
  token_c.markup = String.fromCharCode(marker);
  state.parentType = oldParentType;
  return true;
}

// node_modules/markdown-it/lib/rules_block/paragraph.mjs
function paragraph(state, startLine, endLine) {
  const terminatorRules = state.md.block.ruler.getRules("paragraph");
  const oldParentType = state.parentType;
  let nextLine = startLine + 1;
  state.parentType = "paragraph";
  for (; nextLine < endLine && !state.isEmpty(nextLine); nextLine++) {
    if (state.sCount[nextLine] - state.blkIndent > 3) {
      continue;
    }
    if (state.sCount[nextLine] < 0) {
      continue;
    }
    let terminate = false;
    for (let i = 0, l3 = terminatorRules.length; i < l3; i++) {
      if (terminatorRules[i](state, nextLine, endLine, true)) {
        terminate = true;
        break;
      }
    }
    if (terminate) {
      break;
    }
  }
  const content = asciiTrim(state.getLines(startLine, nextLine, state.blkIndent, false));
  state.line = nextLine;
  const token_o = state.push("paragraph_open", "p", 1);
  token_o.map = [startLine, state.line];
  const token_i = state.push("inline", "", 0);
  token_i.content = content;
  token_i.map = [startLine, state.line];
  token_i.children = [];
  state.push("paragraph_close", "p", -1);
  state.parentType = oldParentType;
  return true;
}

// node_modules/markdown-it/lib/parser_block.mjs
var _rules2 = [
  // First 2 params - rule name & source. Secondary array - list of rules,
  // which can be terminated by this one.
  ["table", table, ["paragraph", "reference"]],
  ["code", code],
  ["fence", fence, ["paragraph", "reference", "blockquote", "list"]],
  ["blockquote", blockquote, ["paragraph", "reference", "blockquote", "list"]],
  ["hr", hr, ["paragraph", "reference", "blockquote", "list"]],
  ["list", list, ["paragraph", "reference", "blockquote"]],
  ["reference", reference],
  ["html_block", html_block, ["paragraph", "reference", "blockquote"]],
  ["heading", heading, ["paragraph", "reference", "blockquote"]],
  ["lheading", lheading],
  ["paragraph", paragraph]
];
function ParserBlock() {
  this.ruler = new ruler_default();
  for (let i = 0; i < _rules2.length; i++) {
    this.ruler.push(_rules2[i][0], _rules2[i][1], { alt: (_rules2[i][2] || []).slice() });
  }
}
ParserBlock.prototype.tokenize = function(state, startLine, endLine) {
  const rules = this.ruler.getRules("");
  const len = rules.length;
  const maxNesting = state.md.options.maxNesting;
  let line = startLine;
  let hasEmptyLines = false;
  while (line < endLine) {
    state.line = line = state.skipEmptyLines(line);
    if (line >= endLine) {
      break;
    }
    if (state.sCount[line] < state.blkIndent) {
      break;
    }
    if (state.level >= maxNesting) {
      state.line = endLine;
      break;
    }
    const prevLine = state.line;
    let ok = false;
    for (let i = 0; i < len; i++) {
      ok = rules[i](state, line, endLine, false);
      if (ok) {
        if (prevLine >= state.line) {
          throw new Error("block rule didn't increment state.line");
        }
        break;
      }
    }
    if (!ok) throw new Error("none of the block rules matched");
    state.tight = !hasEmptyLines;
    if (state.isEmpty(state.line - 1)) {
      hasEmptyLines = true;
    }
    line = state.line;
    if (line < endLine && state.isEmpty(line)) {
      hasEmptyLines = true;
      line++;
      state.line = line;
    }
  }
};
ParserBlock.prototype.parse = function(src, md2, env, outTokens) {
  if (!src) {
    return;
  }
  const state = new this.State(src, md2, env, outTokens);
  this.tokenize(state, state.line, state.lineMax);
};
ParserBlock.prototype.State = state_block_default;
var parser_block_default = ParserBlock;

// node_modules/markdown-it/lib/rules_inline/state_inline.mjs
function StateInline(src, md2, env, outTokens) {
  this.src = src;
  this.env = env;
  this.md = md2;
  this.tokens = outTokens;
  this.tokens_meta = Array(outTokens.length);
  this.pos = 0;
  this.posMax = this.src.length;
  this.level = 0;
  this.pending = "";
  this.pendingLevel = 0;
  this.cache = {};
  this.delimiters = [];
  this._prev_delimiters = [];
  this.backticks = {};
  this.backticksScanned = false;
  this.skipHtmlSpecial = false;
  this.linkLevel = 0;
}
StateInline.prototype.pushPending = function() {
  const token = new token_default("text", "", 0);
  token.content = this.pending;
  token.level = this.pendingLevel;
  this.tokens.push(token);
  this.pending = "";
  return token;
};
StateInline.prototype.push = function(type, tag, nesting) {
  if (this.pending) {
    this.pushPending();
  }
  const token = new token_default(type, tag, nesting);
  let token_meta = null;
  if (nesting < 0) {
    this.level--;
    this.delimiters = this._prev_delimiters.pop();
  }
  token.level = this.level;
  if (nesting > 0) {
    this.level++;
    this._prev_delimiters.push(this.delimiters);
    this.delimiters = [];
    token_meta = { delimiters: this.delimiters };
  }
  this.pendingLevel = this.level;
  this.tokens.push(token);
  this.tokens_meta.push(token_meta);
  return token;
};
StateInline.prototype.scanDelims = function(start, canSplitWord) {
  const max = this.posMax;
  const marker = this.src.charCodeAt(start);
  let lastChar;
  if (start === 0) {
    lastChar = 32;
  } else if (start === 1) {
    lastChar = this.src.charCodeAt(0);
    if ((lastChar & 63488) === 55296) {
      lastChar = 65533;
    }
  } else {
    lastChar = this.src.charCodeAt(start - 1);
    if ((lastChar & 64512) === 56320) {
      const highSurr = this.src.charCodeAt(start - 2);
      lastChar = (highSurr & 64512) === 55296 ? 65536 + (highSurr - 55296 << 10) + (lastChar - 56320) : 65533;
    } else if ((lastChar & 64512) === 55296) {
      lastChar = 65533;
    }
  }
  let pos = start;
  while (pos < max && this.src.charCodeAt(pos) === marker) {
    pos++;
  }
  const count = pos - start;
  let nextChar = pos < max ? this.src.charCodeAt(pos) : 32;
  if ((nextChar & 64512) === 55296) {
    const lowSurr = this.src.charCodeAt(pos + 1);
    nextChar = (lowSurr & 64512) === 56320 ? 65536 + (nextChar - 55296 << 10) + (lowSurr - 56320) : 65533;
  } else if ((nextChar & 64512) === 56320) {
    nextChar = 65533;
  }
  const isLastPunctChar = isMdAsciiPunct(lastChar) || isPunctCharCode(lastChar);
  const isNextPunctChar = isMdAsciiPunct(nextChar) || isPunctCharCode(nextChar);
  const isLastWhiteSpace = isWhiteSpace(lastChar);
  const isNextWhiteSpace = isWhiteSpace(nextChar);
  const left_flanking = !isNextWhiteSpace && (!isNextPunctChar || isLastWhiteSpace || isLastPunctChar);
  const right_flanking = !isLastWhiteSpace && (!isLastPunctChar || isNextWhiteSpace || isNextPunctChar);
  const can_open = left_flanking && (canSplitWord || !right_flanking || isLastPunctChar);
  const can_close = right_flanking && (canSplitWord || !left_flanking || isNextPunctChar);
  return { can_open, can_close, length: count };
};
StateInline.prototype.Token = token_default;
var state_inline_default = StateInline;

// node_modules/markdown-it/lib/rules_inline/text.mjs
function isTerminatorChar(ch) {
  switch (ch) {
    case 10:
    case 33:
    case 35:
    case 36:
    case 37:
    case 38:
    case 42:
    case 43:
    case 45:
    case 58:
    case 60:
    case 61:
    case 62:
    case 64:
    case 91:
    case 92:
    case 93:
    case 94:
    case 95:
    case 96:
    case 123:
    case 125:
    case 126:
      return true;
    default:
      return false;
  }
}
function text(state, silent) {
  let pos = state.pos;
  while (pos < state.posMax && !isTerminatorChar(state.src.charCodeAt(pos))) {
    pos++;
  }
  if (pos === state.pos) {
    return false;
  }
  if (!silent) {
    state.pending += state.src.slice(state.pos, pos);
  }
  state.pos = pos;
  return true;
}

// node_modules/markdown-it/lib/rules_inline/linkify.mjs
function isAsciiAlpha(code2) {
  return code2 >= 65 && code2 <= 90 || code2 >= 97 && code2 <= 122;
}
function isSchemeChar(code2) {
  return code2 >= 65 && code2 <= 90 || code2 >= 97 && code2 <= 122 || code2 >= 48 && code2 <= 57 || code2 === 43 || code2 === 45 || code2 === 46;
}
function linkify2(state, silent) {
  if (!state.md.options.linkify) return false;
  if (state.linkLevel > 0) return false;
  const pos = state.pos;
  const max = state.posMax;
  if (pos + 3 > max) return false;
  if (state.src.charCodeAt(pos) !== 58) return false;
  if (state.src.charCodeAt(pos + 1) !== 47) return false;
  if (state.src.charCodeAt(pos + 2) !== 47) return false;
  const protoMin = pos - Math.min(10, state.pending.length, pos);
  let protoStart = pos;
  while (protoStart > protoMin && isSchemeChar(state.src.charCodeAt(protoStart - 1))) {
    protoStart--;
  }
  if (protoStart === pos || !isAsciiAlpha(state.src.charCodeAt(protoStart))) return false;
  const protoLength = pos - protoStart;
  const link2 = state.md.linkify.matchAtStart(state.src.slice(protoStart));
  if (!link2) return false;
  let url = link2.url;
  if (url.length <= protoLength) return false;
  let urlEnd = url.length;
  while (urlEnd > 0 && url.charCodeAt(urlEnd - 1) === 42) {
    urlEnd--;
  }
  if (urlEnd !== url.length) {
    url = url.slice(0, urlEnd);
  }
  const fullUrl = state.md.normalizeLink(url);
  if (!state.md.validateLink(fullUrl)) return false;
  if (!silent) {
    state.pending = state.pending.slice(0, -protoLength);
    const token_o = state.push("link_open", "a", 1);
    token_o.attrs = [["href", fullUrl]];
    token_o.markup = "linkify";
    token_o.info = "auto";
    const token_t = state.push("text", "", 0);
    token_t.content = state.md.normalizeLinkText(url);
    const token_c = state.push("link_close", "a", -1);
    token_c.markup = "linkify";
    token_c.info = "auto";
  }
  state.pos += url.length - protoLength;
  return true;
}

// node_modules/markdown-it/lib/rules_inline/newline.mjs
function newline(state, silent) {
  let pos = state.pos;
  if (state.src.charCodeAt(pos) !== 10) {
    return false;
  }
  const pmax = state.pending.length - 1;
  const max = state.posMax;
  if (!silent) {
    if (pmax >= 0 && state.pending.charCodeAt(pmax) === 32) {
      if (pmax >= 1 && state.pending.charCodeAt(pmax - 1) === 32) {
        let ws = pmax - 1;
        while (ws >= 1 && state.pending.charCodeAt(ws - 1) === 32) ws--;
        state.pending = state.pending.slice(0, ws);
        state.push("hardbreak", "br", 0);
      } else {
        state.pending = state.pending.slice(0, -1);
        state.push("softbreak", "br", 0);
      }
    } else {
      state.push("softbreak", "br", 0);
    }
  }
  pos++;
  while (pos < max && isSpace(state.src.charCodeAt(pos))) {
    pos++;
  }
  state.pos = pos;
  return true;
}

// node_modules/markdown-it/lib/rules_inline/escape.mjs
var ESCAPED = [];
for (let i = 0; i < 256; i++) {
  ESCAPED.push(0);
}
"\\!\"#$%&'()*+,./:;<=>?@[]^_`{|}~-".split("").forEach(function(ch) {
  ESCAPED[ch.charCodeAt(0)] = 1;
});
function escape2(state, silent) {
  let pos = state.pos;
  const max = state.posMax;
  if (state.src.charCodeAt(pos) !== 92) return false;
  pos++;
  if (pos >= max) return false;
  let ch1 = state.src.charCodeAt(pos);
  if (ch1 === 10) {
    if (!silent) {
      state.push("hardbreak", "br", 0);
    }
    pos++;
    while (pos < max) {
      ch1 = state.src.charCodeAt(pos);
      if (!isSpace(ch1)) break;
      pos++;
    }
    state.pos = pos;
    return true;
  }
  if (ch1 === 32) {
    if (!silent) {
      const token = state.push("text_special", "", 0);
      token.content = "\\";
      token.markup = "\\";
      token.info = "escape";
    }
    state.pos = pos;
    return true;
  }
  let escapedStr = state.src[pos];
  if (ch1 >= 55296 && ch1 <= 56319 && pos + 1 < max) {
    const ch2 = state.src.charCodeAt(pos + 1);
    if (ch2 >= 56320 && ch2 <= 57343) {
      escapedStr += state.src[pos + 1];
      pos++;
    }
  }
  const origStr = "\\" + escapedStr;
  if (!silent) {
    const token = state.push("text_special", "", 0);
    if (ch1 < 256 && ESCAPED[ch1] !== 0) {
      token.content = escapedStr;
    } else {
      token.content = origStr;
    }
    token.markup = origStr;
    token.info = "escape";
  }
  state.pos = pos + 1;
  return true;
}

// node_modules/markdown-it/lib/rules_inline/backticks.mjs
function backtick(state, silent) {
  let pos = state.pos;
  const ch = state.src.charCodeAt(pos);
  if (ch !== 96) {
    return false;
  }
  const start = pos;
  pos++;
  const max = state.posMax;
  while (pos < max && state.src.charCodeAt(pos) === 96) {
    pos++;
  }
  const marker = state.src.slice(start, pos);
  const openerLength = marker.length;
  if (state.backticksScanned && (state.backticks[openerLength] || 0) <= start) {
    if (!silent) state.pending += marker;
    state.pos += openerLength;
    return true;
  }
  let matchEnd = pos;
  let matchStart;
  while ((matchStart = state.src.indexOf("`", matchEnd)) !== -1) {
    matchEnd = matchStart + 1;
    while (matchEnd < max && state.src.charCodeAt(matchEnd) === 96) {
      matchEnd++;
    }
    const closerLength = matchEnd - matchStart;
    if (closerLength === openerLength) {
      if (!silent) {
        const token = state.push("code_inline", "code", 0);
        token.markup = marker;
        token.content = state.src.slice(pos, matchStart).replace(/\n/g, " ").replace(/^ (.+) $/, "$1");
      }
      state.pos = matchEnd;
      return true;
    }
    state.backticks[closerLength] = matchStart;
  }
  state.backticksScanned = true;
  if (!silent) state.pending += marker;
  state.pos += openerLength;
  return true;
}

// node_modules/markdown-it/lib/rules_inline/strikethrough.mjs
function strikethrough_tokenize(state, silent) {
  const start = state.pos;
  const marker = state.src.charCodeAt(start);
  if (silent) {
    return false;
  }
  if (marker !== 126) {
    return false;
  }
  const scanned = state.scanDelims(state.pos, true);
  let len = scanned.length;
  const ch = String.fromCharCode(marker);
  if (len < 2) {
    return false;
  }
  let token;
  if (len % 2) {
    token = state.push("text", "", 0);
    token.content = ch;
    len--;
  }
  for (let i = 0; i < len; i += 2) {
    token = state.push("text", "", 0);
    token.content = ch + ch;
    state.delimiters.push({
      marker,
      length: 0,
      // disable "rule of 3" length checks meant for emphasis
      token: state.tokens.length - 1,
      end: -1,
      open: scanned.can_open,
      close: scanned.can_close
    });
  }
  state.pos += scanned.length;
  return true;
}
function postProcess(state, delimiters) {
  let token;
  const loneMarkers = [];
  const max = delimiters.length;
  for (let i = 0; i < max; i++) {
    const startDelim = delimiters[i];
    if (startDelim.marker !== 126) {
      continue;
    }
    if (startDelim.end === -1) {
      continue;
    }
    const endDelim = delimiters[startDelim.end];
    token = state.tokens[startDelim.token];
    token.type = "s_open";
    token.tag = "s";
    token.nesting = 1;
    token.markup = "~~";
    token.content = "";
    token = state.tokens[endDelim.token];
    token.type = "s_close";
    token.tag = "s";
    token.nesting = -1;
    token.markup = "~~";
    token.content = "";
    if (state.tokens[endDelim.token - 1].type === "text" && state.tokens[endDelim.token - 1].content === "~") {
      loneMarkers.push(endDelim.token - 1);
    }
  }
  while (loneMarkers.length) {
    const i = loneMarkers.pop();
    let j2 = i + 1;
    while (j2 < state.tokens.length && state.tokens[j2].type === "s_close") {
      j2++;
    }
    j2--;
    if (i !== j2) {
      token = state.tokens[j2];
      state.tokens[j2] = state.tokens[i];
      state.tokens[i] = token;
    }
  }
}
function strikethrough_postProcess(state) {
  const tokens_meta = state.tokens_meta;
  const max = state.tokens_meta.length;
  postProcess(state, state.delimiters);
  for (let curr = 0; curr < max; curr++) {
    if (tokens_meta[curr] && tokens_meta[curr].delimiters) {
      postProcess(state, tokens_meta[curr].delimiters);
    }
  }
}
var strikethrough_default = {
  tokenize: strikethrough_tokenize,
  postProcess: strikethrough_postProcess
};

// node_modules/markdown-it/lib/rules_inline/emphasis.mjs
function emphasis_tokenize(state, silent) {
  const start = state.pos;
  const marker = state.src.charCodeAt(start);
  if (silent) {
    return false;
  }
  if (marker !== 95 && marker !== 42) {
    return false;
  }
  const scanned = state.scanDelims(state.pos, marker === 42);
  for (let i = 0; i < scanned.length; i++) {
    const token = state.push("text", "", 0);
    token.content = String.fromCharCode(marker);
    state.delimiters.push({
      // Char code of the starting marker (number).
      //
      marker,
      // Total length of these series of delimiters.
      //
      length: scanned.length,
      // A position of the token this delimiter corresponds to.
      //
      token: state.tokens.length - 1,
      // If this delimiter is matched as a valid opener, `end` will be
      // equal to its position, otherwise it's `-1`.
      //
      end: -1,
      // Boolean flags that determine if this delimiter could open or close
      // an emphasis.
      //
      open: scanned.can_open,
      close: scanned.can_close
    });
  }
  state.pos += scanned.length;
  return true;
}
function postProcess2(state, delimiters) {
  const max = delimiters.length;
  for (let i = max - 1; i >= 0; i--) {
    const startDelim = delimiters[i];
    if (startDelim.marker !== 95 && startDelim.marker !== 42) {
      continue;
    }
    if (startDelim.end === -1) {
      continue;
    }
    const endDelim = delimiters[startDelim.end];
    const isStrong = i > 0 && delimiters[i - 1].end === startDelim.end + 1 && // check that first two markers match and adjacent
    delimiters[i - 1].marker === startDelim.marker && delimiters[i - 1].token === startDelim.token - 1 && // check that last two markers are adjacent (we can safely assume they match)
    delimiters[startDelim.end + 1].token === endDelim.token + 1;
    const ch = String.fromCharCode(startDelim.marker);
    const token_o = state.tokens[startDelim.token];
    token_o.type = isStrong ? "strong_open" : "em_open";
    token_o.tag = isStrong ? "strong" : "em";
    token_o.nesting = 1;
    token_o.markup = isStrong ? ch + ch : ch;
    token_o.content = "";
    const token_c = state.tokens[endDelim.token];
    token_c.type = isStrong ? "strong_close" : "em_close";
    token_c.tag = isStrong ? "strong" : "em";
    token_c.nesting = -1;
    token_c.markup = isStrong ? ch + ch : ch;
    token_c.content = "";
    if (isStrong) {
      state.tokens[delimiters[i - 1].token].content = "";
      state.tokens[delimiters[startDelim.end + 1].token].content = "";
      i--;
    }
  }
}
function emphasis_post_process(state) {
  const tokens_meta = state.tokens_meta;
  const max = state.tokens_meta.length;
  postProcess2(state, state.delimiters);
  for (let curr = 0; curr < max; curr++) {
    if (tokens_meta[curr] && tokens_meta[curr].delimiters) {
      postProcess2(state, tokens_meta[curr].delimiters);
    }
  }
}
var emphasis_default = {
  tokenize: emphasis_tokenize,
  postProcess: emphasis_post_process
};

// node_modules/markdown-it/lib/rules_inline/link.mjs
function link(state, silent) {
  let code2, label, res, ref;
  let href = "";
  let title = "";
  let start = state.pos;
  let parseReference = true;
  if (state.src.charCodeAt(state.pos) !== 91) {
    return false;
  }
  const oldPos = state.pos;
  const max = state.posMax;
  const labelStart = state.pos + 1;
  const labelEnd = state.md.helpers.parseLinkLabel(state, state.pos, true);
  if (labelEnd < 0) {
    return false;
  }
  let pos = labelEnd + 1;
  if (pos < max && state.src.charCodeAt(pos) === 40) {
    parseReference = false;
    pos++;
    for (; pos < max; pos++) {
      code2 = state.src.charCodeAt(pos);
      if (!isSpace(code2) && code2 !== 10) {
        break;
      }
    }
    if (pos >= max) {
      return false;
    }
    start = pos;
    res = state.md.helpers.parseLinkDestination(state.src, pos, state.posMax);
    if (res.ok) {
      href = state.md.normalizeLink(res.str);
      if (state.md.validateLink(href)) {
        pos = res.pos;
      } else {
        href = "";
      }
      start = pos;
      for (; pos < max; pos++) {
        code2 = state.src.charCodeAt(pos);
        if (!isSpace(code2) && code2 !== 10) {
          break;
        }
      }
      res = state.md.helpers.parseLinkTitle(state.src, pos, state.posMax);
      if (pos < max && start !== pos && res.ok) {
        title = res.str;
        pos = res.pos;
        for (; pos < max; pos++) {
          code2 = state.src.charCodeAt(pos);
          if (!isSpace(code2) && code2 !== 10) {
            break;
          }
        }
      }
    }
    if (pos >= max || state.src.charCodeAt(pos) !== 41) {
      parseReference = true;
    }
    pos++;
  }
  if (parseReference) {
    if (typeof state.env.references === "undefined") {
      return false;
    }
    if (pos < max && state.src.charCodeAt(pos) === 91) {
      start = pos + 1;
      pos = state.md.helpers.parseLinkLabel(state, pos);
      if (pos >= 0) {
        label = state.src.slice(start, pos++);
      } else {
        pos = labelEnd + 1;
      }
    } else {
      pos = labelEnd + 1;
    }
    if (!label) {
      label = state.src.slice(labelStart, labelEnd);
    }
    ref = state.env.references[normalizeReference(label)];
    if (!ref) {
      state.pos = oldPos;
      return false;
    }
    href = ref.href;
    title = ref.title;
  }
  if (!silent) {
    state.pos = labelStart;
    state.posMax = labelEnd;
    const token_o = state.push("link_open", "a", 1);
    const attrs = [["href", href]];
    token_o.attrs = attrs;
    if (title) {
      attrs.push(["title", title]);
    }
    state.linkLevel++;
    state.md.inline.tokenize(state);
    state.linkLevel--;
    state.push("link_close", "a", -1);
  }
  state.pos = pos;
  state.posMax = max;
  return true;
}

// node_modules/markdown-it/lib/rules_inline/image.mjs
function image(state, silent) {
  let code2, content, label, pos, ref, res, title, start;
  let href = "";
  const oldPos = state.pos;
  const max = state.posMax;
  if (state.src.charCodeAt(state.pos) !== 33) {
    return false;
  }
  if (state.src.charCodeAt(state.pos + 1) !== 91) {
    return false;
  }
  const labelStart = state.pos + 2;
  const labelEnd = state.md.helpers.parseLinkLabel(state, state.pos + 1, false);
  if (labelEnd < 0) {
    return false;
  }
  pos = labelEnd + 1;
  if (pos < max && state.src.charCodeAt(pos) === 40) {
    pos++;
    for (; pos < max; pos++) {
      code2 = state.src.charCodeAt(pos);
      if (!isSpace(code2) && code2 !== 10) {
        break;
      }
    }
    if (pos >= max) {
      return false;
    }
    start = pos;
    res = state.md.helpers.parseLinkDestination(state.src, pos, state.posMax);
    if (res.ok) {
      href = state.md.normalizeLink(res.str);
      if (state.md.validateLink(href)) {
        pos = res.pos;
      } else {
        href = "";
      }
    }
    start = pos;
    for (; pos < max; pos++) {
      code2 = state.src.charCodeAt(pos);
      if (!isSpace(code2) && code2 !== 10) {
        break;
      }
    }
    res = state.md.helpers.parseLinkTitle(state.src, pos, state.posMax);
    if (pos < max && start !== pos && res.ok) {
      title = res.str;
      pos = res.pos;
      for (; pos < max; pos++) {
        code2 = state.src.charCodeAt(pos);
        if (!isSpace(code2) && code2 !== 10) {
          break;
        }
      }
    } else {
      title = "";
    }
    if (pos >= max || state.src.charCodeAt(pos) !== 41) {
      state.pos = oldPos;
      return false;
    }
    pos++;
  } else {
    if (typeof state.env.references === "undefined") {
      return false;
    }
    if (pos < max && state.src.charCodeAt(pos) === 91) {
      start = pos + 1;
      pos = state.md.helpers.parseLinkLabel(state, pos);
      if (pos >= 0) {
        label = state.src.slice(start, pos++);
      } else {
        pos = labelEnd + 1;
      }
    } else {
      pos = labelEnd + 1;
    }
    if (!label) {
      label = state.src.slice(labelStart, labelEnd);
    }
    ref = state.env.references[normalizeReference(label)];
    if (!ref) {
      state.pos = oldPos;
      return false;
    }
    href = ref.href;
    title = ref.title;
  }
  if (!silent) {
    content = state.src.slice(labelStart, labelEnd);
    const tokens = [];
    state.md.inline.parse(
      content,
      state.md,
      state.env,
      tokens
    );
    const token = state.push("image", "img", 0);
    const attrs = [["src", href], ["alt", ""]];
    token.attrs = attrs;
    token.children = tokens;
    token.content = content;
    if (title) {
      attrs.push(["title", title]);
    }
  }
  state.pos = pos;
  state.posMax = max;
  return true;
}

// node_modules/markdown-it/lib/rules_inline/autolink.mjs
var EMAIL_RE = /^([a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)$/;
var AUTOLINK_RE = /^([a-zA-Z][a-zA-Z0-9+.-]{1,31}):([^<>\x00-\x20]*)$/;
function autolink(state, silent) {
  let pos = state.pos;
  if (state.src.charCodeAt(pos) !== 60) {
    return false;
  }
  const start = state.pos;
  const max = state.posMax;
  for (; ; ) {
    if (++pos >= max) return false;
    const ch = state.src.charCodeAt(pos);
    if (ch === 60) return false;
    if (ch === 62) break;
  }
  const url = state.src.slice(start + 1, pos);
  if (AUTOLINK_RE.test(url)) {
    const fullUrl = state.md.normalizeLink(url);
    if (!state.md.validateLink(fullUrl)) {
      return false;
    }
    if (!silent) {
      const token_o = state.push("link_open", "a", 1);
      token_o.attrs = [["href", fullUrl]];
      token_o.markup = "autolink";
      token_o.info = "auto";
      const token_t = state.push("text", "", 0);
      token_t.content = state.md.normalizeLinkText(url);
      const token_c = state.push("link_close", "a", -1);
      token_c.markup = "autolink";
      token_c.info = "auto";
    }
    state.pos += url.length + 2;
    return true;
  }
  if (EMAIL_RE.test(url)) {
    const fullUrl = state.md.normalizeLink("mailto:" + url);
    if (!state.md.validateLink(fullUrl)) {
      return false;
    }
    if (!silent) {
      const token_o = state.push("link_open", "a", 1);
      token_o.attrs = [["href", fullUrl]];
      token_o.markup = "autolink";
      token_o.info = "auto";
      const token_t = state.push("text", "", 0);
      token_t.content = state.md.normalizeLinkText(url);
      const token_c = state.push("link_close", "a", -1);
      token_c.markup = "autolink";
      token_c.info = "auto";
    }
    state.pos += url.length + 2;
    return true;
  }
  return false;
}

// node_modules/markdown-it/lib/rules_inline/html_inline.mjs
function isLinkOpen2(str) {
  return /^<a[>\s]/i.test(str);
}
function isLinkClose2(str) {
  return /^<\/a\s*>/i.test(str);
}
function isLetter(ch) {
  const lc = ch | 32;
  return lc >= 97 && lc <= 122;
}
function scanSpecial(state, pos) {
  const src = state.src;
  let start;
  let terminator;
  if (src.startsWith("<!--", pos)) {
    if (src.startsWith(">", pos + 4)) {
      return pos + 5;
    }
    if (src.startsWith("->", pos + 4)) {
      return pos + 6;
    }
    start = pos + 4;
    terminator = "-->";
  } else if (src.startsWith("<![CDATA[", pos)) {
    start = pos + 9;
    terminator = "]]>";
  } else if (src.charCodeAt(pos + 1) === 63) {
    start = pos + 2;
    terminator = "?>";
  } else if (isLetter(src.charCodeAt(pos + 2))) {
    start = pos + 3;
    terminator = ">";
  } else {
    return -1;
  }
  if (state.skipHtmlSpecial) {
    return -1;
  }
  const end = src.indexOf(terminator, start);
  if (end < 0) {
    state.skipHtmlSpecial = true;
    return -1;
  }
  return end + terminator.length;
}
function html_inline(state, silent) {
  if (!state.md.options.html) {
    return false;
  }
  const max = state.posMax;
  const pos = state.pos;
  if (state.src.charCodeAt(pos) !== 60 || pos + 2 >= max) {
    return false;
  }
  let end;
  const ch = state.src.charCodeAt(pos + 1);
  if (ch === 33 || ch === 63) {
    end = scanSpecial(state, pos);
  } else if (ch === 47 || isLetter(ch)) {
    const match2 = state.src.slice(pos).match(HTML_OPEN_CLOSE_TAG_RE);
    end = match2 ? pos + match2[0].length : -1;
  } else {
    return false;
  }
  if (end < 0) {
    return false;
  }
  if (!silent) {
    const token = state.push("html_inline", "", 0);
    token.content = state.src.slice(pos, end);
    if (isLinkOpen2(token.content)) state.linkLevel++;
    if (isLinkClose2(token.content)) state.linkLevel--;
  }
  state.pos = end;
  return true;
}

// node_modules/markdown-it/lib/rules_inline/entity.mjs
var DIGITAL_RE = /^&#((?:x[a-f0-9]{1,6}|[0-9]{1,7}));/i;
var NAMED_RE = /^&([a-z][a-z0-9]{1,31});/i;
function entity(state, silent) {
  const pos = state.pos;
  const max = state.posMax;
  if (state.src.charCodeAt(pos) !== 38) return false;
  if (pos + 1 >= max) return false;
  const ch = state.src.charCodeAt(pos + 1);
  if (ch === 35) {
    const match2 = state.src.slice(pos).match(DIGITAL_RE);
    if (match2) {
      if (!silent) {
        const code2 = match2[1][0].toLowerCase() === "x" ? parseInt(match2[1].slice(1), 16) : parseInt(match2[1], 10);
        const token = state.push("text_special", "", 0);
        token.content = isValidEntityCode(code2) ? fromCodePoint2(code2) : fromCodePoint2(65533);
        token.markup = match2[0];
        token.info = "entity";
      }
      state.pos += match2[0].length;
      return true;
    }
  } else {
    const match2 = state.src.slice(pos).match(NAMED_RE);
    if (match2) {
      const decoded = decodeHTMLStrict(match2[0]);
      if (decoded !== match2[0]) {
        if (!silent) {
          const token = state.push("text_special", "", 0);
          token.content = decoded;
          token.markup = match2[0];
          token.info = "entity";
        }
        state.pos += match2[0].length;
        return true;
      }
    }
  }
  return false;
}

// node_modules/markdown-it/lib/rules_inline/balance_pairs.mjs
function processDelimiters(delimiters) {
  const openersBottom = {};
  const max = delimiters.length;
  if (!max) return;
  let headerIdx = 0;
  let lastTokenIdx = -2;
  const jumps = [];
  for (let closerIdx = 0; closerIdx < max; closerIdx++) {
    const closer = delimiters[closerIdx];
    jumps.push(0);
    if (delimiters[headerIdx].marker !== closer.marker || lastTokenIdx !== closer.token - 1) {
      headerIdx = closerIdx;
    }
    lastTokenIdx = closer.token;
    closer.length = closer.length || 0;
    if (!closer.close) continue;
    if (!openersBottom.hasOwnProperty(closer.marker)) {
      openersBottom[closer.marker] = [-1, -1, -1, -1, -1, -1];
    }
    const minOpenerIdx = openersBottom[closer.marker][(closer.open ? 3 : 0) + closer.length % 3];
    let openerIdx = headerIdx - jumps[headerIdx] - 1;
    let newMinOpenerIdx = openerIdx;
    for (; openerIdx > minOpenerIdx; openerIdx -= jumps[openerIdx] + 1) {
      const opener = delimiters[openerIdx];
      if (opener.marker !== closer.marker) continue;
      if (opener.open && opener.end < 0) {
        let isOddMatch = false;
        if (opener.close || closer.open) {
          if ((opener.length + closer.length) % 3 === 0) {
            if (opener.length % 3 !== 0 || closer.length % 3 !== 0) {
              isOddMatch = true;
            }
          }
        }
        if (!isOddMatch) {
          const lastJump = openerIdx > 0 && !delimiters[openerIdx - 1].open ? jumps[openerIdx - 1] + 1 : 0;
          jumps[closerIdx] = closerIdx - openerIdx + lastJump;
          jumps[openerIdx] = lastJump;
          closer.open = false;
          opener.end = closerIdx;
          opener.close = false;
          newMinOpenerIdx = -1;
          lastTokenIdx = -2;
          break;
        }
      }
    }
    if (newMinOpenerIdx !== -1) {
      openersBottom[closer.marker][(closer.open ? 3 : 0) + (closer.length || 0) % 3] = newMinOpenerIdx;
    }
  }
}
function link_pairs(state) {
  const tokens_meta = state.tokens_meta;
  const max = state.tokens_meta.length;
  processDelimiters(state.delimiters);
  for (let curr = 0; curr < max; curr++) {
    if (tokens_meta[curr] && tokens_meta[curr].delimiters) {
      processDelimiters(tokens_meta[curr].delimiters);
    }
  }
}

// node_modules/markdown-it/lib/rules_inline/fragments_join.mjs
function fragments_join(state) {
  let curr, last;
  let level = 0;
  const tokens = state.tokens;
  const max = state.tokens.length;
  for (curr = last = 0; curr < max; curr++) {
    if (tokens[curr].nesting < 0) level--;
    tokens[curr].level = level;
    if (tokens[curr].nesting > 0) level++;
    if (tokens[curr].type === "text" && curr + 1 < max && tokens[curr + 1].type === "text") {
      tokens[curr + 1].content = tokens[curr].content + tokens[curr + 1].content;
    } else {
      if (curr !== last) {
        tokens[last] = tokens[curr];
      }
      last++;
    }
  }
  if (curr !== last) {
    tokens.length = last;
  }
}

// node_modules/markdown-it/lib/parser_inline.mjs
var _rules3 = [
  ["text", text],
  ["linkify", linkify2],
  ["newline", newline],
  ["escape", escape2],
  ["backticks", backtick],
  ["strikethrough", strikethrough_default.tokenize],
  ["emphasis", emphasis_default.tokenize],
  ["link", link],
  ["image", image],
  ["autolink", autolink],
  ["html_inline", html_inline],
  ["entity", entity]
];
var _rules22 = [
  ["balance_pairs", link_pairs],
  ["strikethrough", strikethrough_default.postProcess],
  ["emphasis", emphasis_default.postProcess],
  // rules for pairs separate '**' into its own text tokens, which may be left unused,
  // rule below merges unused segments back with the rest of the text
  ["fragments_join", fragments_join]
];
function ParserInline() {
  this.ruler = new ruler_default();
  for (let i = 0; i < _rules3.length; i++) {
    this.ruler.push(_rules3[i][0], _rules3[i][1]);
  }
  this.ruler2 = new ruler_default();
  for (let i = 0; i < _rules22.length; i++) {
    this.ruler2.push(_rules22[i][0], _rules22[i][1]);
  }
}
ParserInline.prototype.skipToken = function(state) {
  const pos = state.pos;
  const rules = this.ruler.getRules("");
  const len = rules.length;
  const maxNesting = state.md.options.maxNesting;
  const cache = state.cache;
  if (typeof cache[pos] !== "undefined") {
    state.pos = cache[pos];
    return;
  }
  let ok = false;
  if (state.level < maxNesting) {
    for (let i = 0; i < len; i++) {
      state.level++;
      ok = rules[i](state, true);
      state.level--;
      if (ok) {
        if (pos >= state.pos) {
          throw new Error("inline rule didn't increment state.pos");
        }
        break;
      }
    }
  } else {
    state.pos = state.posMax;
  }
  if (!ok) {
    state.pos++;
  }
  cache[pos] = state.pos;
};
ParserInline.prototype.tokenize = function(state) {
  const rules = this.ruler.getRules("");
  const len = rules.length;
  const end = state.posMax;
  const maxNesting = state.md.options.maxNesting;
  while (state.pos < end) {
    const prevPos = state.pos;
    let ok = false;
    if (state.level < maxNesting) {
      for (let i = 0; i < len; i++) {
        ok = rules[i](state, false);
        if (ok) {
          if (prevPos >= state.pos) {
            throw new Error("inline rule didn't increment state.pos");
          }
          break;
        }
      }
    }
    if (ok) {
      if (state.pos >= end) {
        break;
      }
      continue;
    }
    state.pending += state.src[state.pos++];
  }
  if (state.pending) {
    state.pushPending();
  }
};
ParserInline.prototype.parse = function(str, md2, env, outTokens) {
  const state = new this.State(str, md2, env, outTokens);
  this.tokenize(state);
  const rules = this.ruler2.getRules("");
  const len = rules.length;
  for (let i = 0; i < len; i++) {
    rules[i](state);
  }
};
ParserInline.prototype.State = state_inline_default;
var parser_inline_default = ParserInline;

// node_modules/linkify-it/lib/re.mjs
function re_default(opts) {
  const re2 = {};
  opts = opts || {};
  re2.src_Any = regex_default.source;
  re2.src_Cc = regex_default2.source;
  re2.src_Z = regex_default6.source;
  re2.src_P = regex_default4.source;
  re2.src_ZPCc = [re2.src_Z, re2.src_P, re2.src_Cc].join("|");
  re2.src_ZCc = [re2.src_Z, re2.src_Cc].join("|");
  const text_separators = "[><\uFF5C]";
  re2.src_pseudo_letter = `(?:(?!${text_separators}|${re2.src_ZPCc})${re2.src_Any})`;
  re2.src_ip4 = "(?:(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)";
  re2.src_auth = `(?:(?:(?!${re2.src_ZCc}|[@/\\[\\]()]).){1,50}@)?`;
  re2.src_port = "(?::(?:6(?:[0-4]\\d{3}|5(?:[0-4]\\d{2}|5(?:[0-2]\\d|3[0-5])))|[1-5]?\\d{1,4}))?";
  re2.src_host_terminator = `(?=$|${text_separators}|${re2.src_ZPCc})(?!${opts["---"] ? "-(?!--)|" : "-|"}_|:\\d|\\.-|\\.(?!$|${re2.src_ZPCc}))`;
  re2.src_path = `(?:[/?#](?:(?!${re2.src_ZCc}|${text_separators}|[()[\\]{}.,"'?!\\-;]).|\\[(?:(?!${re2.src_ZCc}|\\]).)*\\]|\\((?:(?!${re2.src_ZCc}|[)]).)*\\)|\\{(?:(?!${re2.src_ZCc}|[}]).)*\\}|\\"(?:(?!${re2.src_ZCc}|["]).)+\\"|\\'(?:(?!${re2.src_ZCc}|[']).)+\\'|\\'(?=${re2.src_pseudo_letter}|[-])|\\.{2,}[a-zA-Z0-9%/&]|\\.(?!${re2.src_ZCc}|[.]|$)|` + (opts["---"] ? "\\-(?!--(?:[^-]|$))(?:-*)|" : "\\-+|") + // allow `,,,` in paths
  `,(?!${re2.src_ZCc}|$)|;(?!${re2.src_ZCc}|$)|\\!+(?!${re2.src_ZCc}|[!]|$)|\\?(?!${re2.src_ZCc}|[?]|$))+|\\/)?`;
  re2.src_email_name = '[\\-;:&=\\+\\$,\\.a-zA-Z0-9_][\\-;:&=\\+\\$,\\"\\.a-zA-Z0-9_]{0,63}';
  re2.src_xn = "xn--[a-z0-9\\-]{1,59}";
  re2.src_domain_root = // Allow letters & digits (http://test1)
  "(?:" + re2.src_xn + `|${re2.src_pseudo_letter}{1,63})`;
  re2.src_domain = "(?:" + re2.src_xn + `|(?:${re2.src_pseudo_letter})|(?:${re2.src_pseudo_letter}(?:-|${re2.src_pseudo_letter}){0,61}${re2.src_pseudo_letter}))`;
  re2.src_host = `(?:(?:(?:(?:${re2.src_domain})\\.)*${re2.src_domain}))`;
  re2.tpl_host_fuzzy = "(?:" + re2.src_ip4 + `|(?:(?:(?:${re2.src_domain})\\.)+(?:%TLDS%)))`;
  re2.tpl_host_no_ip_fuzzy = `(?:(?:(?:${re2.src_domain})\\.)+(?:%TLDS%))`;
  re2.src_host_strict = re2.src_host + re2.src_host_terminator;
  re2.tpl_host_fuzzy_strict = re2.tpl_host_fuzzy + re2.src_host_terminator;
  re2.src_host_port_strict = re2.src_host + re2.src_port + re2.src_host_terminator;
  re2.tpl_host_port_fuzzy_strict = re2.tpl_host_fuzzy + re2.src_port + re2.src_host_terminator;
  re2.tpl_host_port_no_ip_fuzzy_strict = re2.tpl_host_no_ip_fuzzy + re2.src_port + re2.src_host_terminator;
  re2.tpl_host_fuzzy_test = `localhost|www\\.|\\.\\d{1,3}\\.|(?:\\.(?:%TLDS%)(?:${re2.src_ZPCc}|>|$))`;
  re2.tpl_email_fuzzy = `(^|${text_separators}|"|\\(|${re2.src_ZCc})(${re2.src_email_name}@${re2.tpl_host_fuzzy_strict})`;
  re2.tpl_link_fuzzy = // Fuzzy link can't be prepended with .:/\- and non punctuation.
  // but can start with > (markdown blockquote)
  `(^|(?![.:/\\-_@])(?:[$+<=>^\`|\uFF5C]|${re2.src_ZPCc}))((?![$+<=>^\`|\uFF5C])${re2.tpl_host_port_fuzzy_strict}${re2.src_path})`;
  re2.tpl_link_no_ip_fuzzy = // Fuzzy link can't be prepended with .:/\- and non punctuation.
  // but can start with > (markdown blockquote)
  `(^|(?![.:/\\-_@])(?:[$+<=>^\`|\uFF5C]|${re2.src_ZPCc}))((?![$+<=>^\`|\uFF5C])${re2.tpl_host_port_no_ip_fuzzy_strict}${re2.src_path})`;
  return re2;
}

// node_modules/linkify-it/index.mjs
function assign3(obj) {
  const sources = Array.prototype.slice.call(arguments, 1);
  sources.forEach(function(source) {
    if (!source) {
      return;
    }
    Object.keys(source).forEach(function(key) {
      obj[key] = source[key];
    });
  });
  return obj;
}
function _class2(obj) {
  return Object.prototype.toString.call(obj);
}
function isString2(obj) {
  return _class2(obj) === "[object String]";
}
function isObject(obj) {
  return _class2(obj) === "[object Object]";
}
function isRegExp(obj) {
  return _class2(obj) === "[object RegExp]";
}
function isFunction(obj) {
  return _class2(obj) === "[object Function]";
}
function escapeRE2(str) {
  return str.replace(/[.?*+^$[\]\\(){}|-]/g, "\\$&");
}
var defaultOptions = {
  fuzzyLink: true,
  fuzzyEmail: true,
  fuzzyIP: false
};
function isOptionsObj(obj) {
  return Object.keys(obj || {}).reduce(function(acc, k2) {
    return acc || defaultOptions.hasOwnProperty(k2);
  }, false);
}
var defaultSchemas = {
  "http:": {
    validate: function(text2, pos, self) {
      const tail = text2.slice(pos);
      if (!self.re.http) {
        self.re.http = new RegExp(
          `^\\/\\/${self.re.src_auth}${self.re.src_host_port_strict}${self.re.src_path}`,
          "i"
        );
      }
      if (self.re.http.test(tail)) {
        return tail.match(self.re.http)[0].length;
      }
      return 0;
    }
  },
  "https:": "http:",
  "ftp:": "http:",
  "//": {
    validate: function(text2, pos, self) {
      const tail = text2.slice(pos);
      if (!self.re.no_http) {
        self.re.no_http = new RegExp(
          "^" + self.re.src_auth + // Don't allow single-level domains, because of false positives like '//test'
          // with code comments
          `(?:localhost|(?:(?:${self.re.src_domain})\\.)+${self.re.src_domain_root})` + self.re.src_port + self.re.src_host_terminator + self.re.src_path,
          "i"
        );
      }
      if (self.re.no_http.test(tail)) {
        if (pos >= 3 && text2[pos - 3] === ":") {
          return 0;
        }
        if (pos >= 3 && text2[pos - 3] === "/") {
          return 0;
        }
        return tail.match(self.re.no_http)[0].length;
      }
      return 0;
    }
  },
  "mailto:": {
    validate: function(text2, pos, self) {
      const tail = text2.slice(pos);
      if (!self.re.mailto) {
        self.re.mailto = new RegExp(
          `^${self.re.src_email_name}@${self.re.src_host_strict}`,
          "i"
        );
      }
      if (self.re.mailto.test(tail)) {
        return tail.match(self.re.mailto)[0].length;
      }
      return 0;
    }
  }
};
var tlds_2ch_src_re = "a[cdefgilmnoqrstuwxz]|b[abdefghijmnorstvwyz]|c[acdfghiklmnoruvwxyz]|d[ejkmoz]|e[cegrstu]|f[ijkmor]|g[abdefghilmnpqrstuwy]|h[kmnrtu]|i[delmnoqrst]|j[emop]|k[eghimnprwyz]|l[abcikrstuvy]|m[acdeghklmnopqrstuvwxyz]|n[acefgilopruz]|om|p[aefghklmnrstwy]|qa|r[eosuw]|s[abcdeghijklmnortuvxyz]|t[cdfghjklmnortvwz]|u[agksyz]|v[aceginu]|w[fs]|y[et]|z[amw]";
var tlds_default = "biz|com|edu|gov|net|org|pro|web|xxx|aero|asia|coop|info|museum|name|shop|\u0440\u0444".split("|");
function createValidator(re2) {
  return function(text2, pos) {
    const tail = text2.slice(pos);
    if (re2.test(tail)) {
      return tail.match(re2)[0].length;
    }
    return 0;
  };
}
function createNormalizer() {
  return function(match2, self) {
    self.normalize(match2);
  };
}
function compile(self) {
  const re2 = self.re = re_default(self.__opts__);
  const tlds2 = self.__tlds__.slice();
  self.onCompile();
  if (!self.__tlds_replaced__) {
    tlds2.push(tlds_2ch_src_re);
  }
  tlds2.push(re2.src_xn);
  re2.src_tlds = tlds2.join("|");
  function untpl(tpl) {
    return tpl.replace("%TLDS%", re2.src_tlds);
  }
  re2.email_fuzzy = RegExp(untpl(re2.tpl_email_fuzzy), "i");
  re2.email_fuzzy_global = RegExp(untpl(re2.tpl_email_fuzzy), "ig");
  re2.link_fuzzy = RegExp(untpl(re2.tpl_link_fuzzy), "i");
  re2.link_fuzzy_global = RegExp(untpl(re2.tpl_link_fuzzy), "ig");
  re2.link_no_ip_fuzzy = RegExp(untpl(re2.tpl_link_no_ip_fuzzy), "i");
  re2.link_no_ip_fuzzy_global = RegExp(untpl(re2.tpl_link_no_ip_fuzzy), "ig");
  re2.host_fuzzy_test = RegExp(untpl(re2.tpl_host_fuzzy_test), "i");
  const aliases = [];
  self.__compiled__ = {};
  function schemaError(name, val) {
    throw new Error(`(LinkifyIt) Invalid schema "${name}": ${val}`);
  }
  Object.keys(self.__schemas__).forEach(function(name) {
    const val = self.__schemas__[name];
    if (val === null) {
      return;
    }
    const compiled = { validate: null, link: null };
    self.__compiled__[name] = compiled;
    if (isObject(val)) {
      if (isRegExp(val.validate)) {
        compiled.validate = createValidator(val.validate);
      } else if (isFunction(val.validate)) {
        compiled.validate = val.validate;
      } else {
        schemaError(name, val);
      }
      if (isFunction(val.normalize)) {
        compiled.normalize = val.normalize;
      } else if (!val.normalize) {
        compiled.normalize = createNormalizer();
      } else {
        schemaError(name, val);
      }
      return;
    }
    if (isString2(val)) {
      aliases.push(name);
      return;
    }
    schemaError(name, val);
  });
  aliases.forEach(function(alias) {
    if (!self.__compiled__[self.__schemas__[alias]]) {
      return;
    }
    self.__compiled__[alias].validate = self.__compiled__[self.__schemas__[alias]].validate;
    self.__compiled__[alias].normalize = self.__compiled__[self.__schemas__[alias]].normalize;
  });
  self.__compiled__[""] = { validate: null, normalize: createNormalizer() };
  const slist = Object.keys(self.__compiled__).filter(function(name) {
    return name.length > 0 && self.__compiled__[name];
  }).map(escapeRE2).join("|");
  self.re.schema_test = RegExp(`(^|(?!_)(?:[><\uFF5C]|${re2.src_ZPCc}))(${slist})`, "i");
  self.re.schema_search = RegExp(`(^|(?!_)(?:[><\uFF5C]|${re2.src_ZPCc}))(${slist})`, "ig");
  self.re.schema_at_start = RegExp(`^${self.re.schema_search.source}`, "i");
  self.re.pretest = RegExp(
    `(${self.re.schema_test.source})|(${self.re.host_fuzzy_test.source})|@`,
    "i"
  );
}
function Match(text2, schema, index, lastIndex) {
  const raw = text2.slice(index, lastIndex);
  this.schema = schema.toLowerCase();
  this.index = index;
  this.lastIndex = lastIndex;
  this.raw = raw;
  this.text = raw;
  this.url = raw;
}
function LinkifyIt(schemas, options) {
  if (!(this instanceof LinkifyIt)) {
    return new LinkifyIt(schemas, options);
  }
  if (!options) {
    if (isOptionsObj(schemas)) {
      options = schemas;
      schemas = {};
    }
  }
  this.__opts__ = assign3({}, defaultOptions, options);
  this.__schemas__ = assign3({}, defaultSchemas, schemas);
  this.__compiled__ = {};
  this.__tlds__ = tlds_default;
  this.__tlds_replaced__ = false;
  this.re = {};
  compile(this);
}
LinkifyIt.prototype.add = function add(schema, definition) {
  this.__schemas__[schema] = definition;
  compile(this);
  return this;
};
LinkifyIt.prototype.set = function set(options) {
  this.__opts__ = assign3(this.__opts__, options);
  return this;
};
LinkifyIt.prototype.test = function test(text2) {
  if (!text2.length) {
    return false;
  }
  let m, re2;
  if (this.re.schema_test.test(text2)) {
    re2 = this.re.schema_search;
    re2.lastIndex = 0;
    while ((m = re2.exec(text2)) !== null) {
      if (this.testSchemaAt(text2, m[2], re2.lastIndex)) {
        return true;
      }
    }
  }
  if (this.__opts__.fuzzyLink && this.__compiled__["http:"]) {
    if (text2.search(this.re.host_fuzzy_test) >= 0) {
      if (text2.match(this.__opts__.fuzzyIP ? this.re.link_fuzzy : this.re.link_no_ip_fuzzy) !== null) {
        return true;
      }
    }
  }
  if (this.__opts__.fuzzyEmail && this.__compiled__["mailto:"]) {
    if (text2.indexOf("@") >= 0) {
      if (text2.match(this.re.email_fuzzy) !== null) {
        return true;
      }
    }
  }
  return false;
};
LinkifyIt.prototype.pretest = function pretest(text2) {
  return this.re.pretest.test(text2);
};
LinkifyIt.prototype.testSchemaAt = function testSchemaAt(text2, schema, pos) {
  if (!this.__compiled__[schema.toLowerCase()]) {
    return 0;
  }
  return this.__compiled__[schema.toLowerCase()].validate(text2, pos, this);
};
LinkifyIt.prototype.match = function match(text2) {
  const result = [];
  const type_schemed = [];
  const type_fuzzy_link = [];
  const type_fuzzy_email = [];
  let m, len, re2;
  function choose(a, b) {
    if (!a) {
      return b;
    }
    if (!b) {
      return a;
    }
    if (a.index !== b.index) {
      return a.index < b.index ? a : b;
    }
    return a.lastIndex >= b.lastIndex ? a : b;
  }
  if (!text2.length) {
    return null;
  }
  if (this.re.schema_test.test(text2)) {
    re2 = this.re.schema_search;
    re2.lastIndex = 0;
    while ((m = re2.exec(text2)) !== null) {
      len = this.testSchemaAt(text2, m[2], re2.lastIndex);
      if (len) {
        type_schemed.push({
          schema: m[2],
          index: m.index + m[1].length,
          lastIndex: m.index + m[0].length + len
        });
      }
    }
  }
  if (this.__opts__.fuzzyLink && this.__compiled__["http:"]) {
    re2 = this.__opts__.fuzzyIP ? this.re.link_fuzzy_global : this.re.link_no_ip_fuzzy_global;
    re2.lastIndex = 0;
    while ((m = re2.exec(text2)) !== null) {
      type_fuzzy_link.push({
        schema: "",
        index: m.index + m[1].length,
        lastIndex: m.index + m[0].length
      });
    }
  }
  if (this.__opts__.fuzzyEmail && this.__compiled__["mailto:"]) {
    re2 = this.re.email_fuzzy_global;
    re2.lastIndex = 0;
    while ((m = re2.exec(text2)) !== null) {
      type_fuzzy_email.push({
        schema: "mailto:",
        index: m.index + m[1].length,
        lastIndex: m.index + m[0].length
      });
    }
  }
  const indexes = [0, 0, 0];
  let lastIndex = 0;
  for (; ; ) {
    const candidates = [
      type_schemed[indexes[0]],
      type_fuzzy_email[indexes[1]],
      type_fuzzy_link[indexes[2]]
    ];
    const candidate = choose(choose(candidates[0], candidates[1]), candidates[2]);
    if (!candidate) {
      break;
    }
    if (candidate === candidates[0]) {
      indexes[0]++;
    } else if (candidate === candidates[1]) {
      indexes[1]++;
    } else {
      indexes[2]++;
    }
    if (candidate.index < lastIndex) {
      continue;
    }
    const match2 = new Match(text2, candidate.schema, candidate.index, candidate.lastIndex);
    this.__compiled__[match2.schema].normalize(match2, this);
    result.push(match2);
    lastIndex = candidate.lastIndex;
  }
  if (result.length) {
    return result;
  }
  return null;
};
LinkifyIt.prototype.matchAtStart = function matchAtStart(text2) {
  if (!text2.length) return null;
  const m = this.re.schema_at_start.exec(text2);
  if (!m) return null;
  const len = this.testSchemaAt(text2, m[2], m[0].length);
  if (!len) return null;
  const match2 = new Match(text2, m[2], m.index + m[1].length, m.index + m[0].length + len);
  this.__compiled__[match2.schema].normalize(match2, this);
  return match2;
};
LinkifyIt.prototype.tlds = function tlds(list2, keepOld) {
  list2 = Array.isArray(list2) ? list2 : [list2];
  if (!keepOld) {
    this.__tlds__ = list2.slice();
    this.__tlds_replaced__ = true;
    compile(this);
    return this;
  }
  this.__tlds__ = this.__tlds__.concat(list2).sort().filter(function(el, idx, arr) {
    return el !== arr[idx - 1];
  }).reverse();
  compile(this);
  return this;
};
LinkifyIt.prototype.normalize = function normalize2(match2) {
  if (!match2.schema) {
    match2.url = `http://${match2.url}`;
  }
  if (match2.schema === "mailto:" && !/^mailto:/i.test(match2.url)) {
    match2.url = `mailto:${match2.url}`;
  }
};
LinkifyIt.prototype.onCompile = function onCompile() {
};
var linkify_it_default = LinkifyIt;

// node_modules/markdown-it/lib/index.mjs
var import_punycode = __toESM(require_punycode(), 1);

// node_modules/markdown-it/lib/presets/default.mjs
var default_default = {
  options: {
    // Enable HTML tags in source
    html: false,
    // Use '/' to close single tags (<br />)
    xhtmlOut: false,
    // Convert '\n' in paragraphs into <br>
    breaks: false,
    // CSS language prefix for fenced blocks
    langPrefix: "language-",
    // autoconvert URL-like texts to links
    linkify: false,
    // Enable some language-neutral replacements + quotes beautification
    typographer: false,
    // Double + single quotes replacement pairs, when typographer enabled,
    // and smartquotes on. Could be either a String or an Array.
    //
    // For example, you can use '«»„“' for Russian, '„“‚‘' for German,
    // and ['«\xA0', '\xA0»', '‹\xA0', '\xA0›'] for French (including nbsp).
    quotes: "\u201C\u201D\u2018\u2019",
    /* “”‘’ */
    // Highlighter function. Should return escaped HTML,
    // or '' if the source string is not changed and should be escaped externaly.
    // If result starts with <pre... internal wrapper is skipped.
    //
    // function (/*str, lang*/) { return ''; }
    //
    highlight: null,
    // Internal protection, recursion limit
    maxNesting: 100
  },
  components: {
    core: {},
    block: {},
    inline: {}
  }
};

// node_modules/markdown-it/lib/presets/zero.mjs
var zero_default = {
  options: {
    // Enable HTML tags in source
    html: false,
    // Use '/' to close single tags (<br />)
    xhtmlOut: false,
    // Convert '\n' in paragraphs into <br>
    breaks: false,
    // CSS language prefix for fenced blocks
    langPrefix: "language-",
    // autoconvert URL-like texts to links
    linkify: false,
    // Enable some language-neutral replacements + quotes beautification
    typographer: false,
    // Double + single quotes replacement pairs, when typographer enabled,
    // and smartquotes on. Could be either a String or an Array.
    //
    // For example, you can use '«»„“' for Russian, '„“‚‘' for German,
    // and ['«\xA0', '\xA0»', '‹\xA0', '\xA0›'] for French (including nbsp).
    quotes: "\u201C\u201D\u2018\u2019",
    /* “”‘’ */
    // Highlighter function. Should return escaped HTML,
    // or '' if the source string is not changed and should be escaped externaly.
    // If result starts with <pre... internal wrapper is skipped.
    //
    // function (/*str, lang*/) { return ''; }
    //
    highlight: null,
    // Internal protection, recursion limit
    maxNesting: 20
  },
  components: {
    core: {
      rules: [
        "normalize",
        "block",
        "inline",
        "text_join"
      ]
    },
    block: {
      rules: [
        "paragraph"
      ]
    },
    inline: {
      rules: [
        "text"
      ],
      rules2: [
        "balance_pairs",
        "fragments_join"
      ]
    }
  }
};

// node_modules/markdown-it/lib/presets/commonmark.mjs
var commonmark_default = {
  options: {
    // Enable HTML tags in source
    html: true,
    // Use '/' to close single tags (<br />)
    xhtmlOut: true,
    // Convert '\n' in paragraphs into <br>
    breaks: false,
    // CSS language prefix for fenced blocks
    langPrefix: "language-",
    // autoconvert URL-like texts to links
    linkify: false,
    // Enable some language-neutral replacements + quotes beautification
    typographer: false,
    // Double + single quotes replacement pairs, when typographer enabled,
    // and smartquotes on. Could be either a String or an Array.
    //
    // For example, you can use '«»„“' for Russian, '„“‚‘' for German,
    // and ['«\xA0', '\xA0»', '‹\xA0', '\xA0›'] for French (including nbsp).
    quotes: "\u201C\u201D\u2018\u2019",
    /* “”‘’ */
    // Highlighter function. Should return escaped HTML,
    // or '' if the source string is not changed and should be escaped externaly.
    // If result starts with <pre... internal wrapper is skipped.
    //
    // function (/*str, lang*/) { return ''; }
    //
    highlight: null,
    // Internal protection, recursion limit
    maxNesting: 20
  },
  components: {
    core: {
      rules: [
        "normalize",
        "block",
        "inline",
        "text_join"
      ]
    },
    block: {
      rules: [
        "blockquote",
        "code",
        "fence",
        "heading",
        "hr",
        "html_block",
        "lheading",
        "list",
        "reference",
        "paragraph"
      ]
    },
    inline: {
      rules: [
        "autolink",
        "backticks",
        "emphasis",
        "entity",
        "escape",
        "html_inline",
        "image",
        "link",
        "newline",
        "text"
      ],
      rules2: [
        "balance_pairs",
        "emphasis",
        "fragments_join"
      ]
    }
  }
};

// node_modules/markdown-it/lib/index.mjs
var config = {
  default: default_default,
  zero: zero_default,
  commonmark: commonmark_default
};
var BAD_PROTO_RE = /^(vbscript|javascript|file|data):/;
var GOOD_DATA_RE = /^data:image\/(gif|png|jpeg|webp);/;
function validateLink(url) {
  const str = url.trim().toLowerCase();
  return BAD_PROTO_RE.test(str) ? GOOD_DATA_RE.test(str) : true;
}
var RECODE_HOSTNAME_FOR = ["http:", "https:", "mailto:"];
function normalizeLink(url) {
  const parsed = parse_default(url, true);
  if (parsed.hostname) {
    if (!parsed.protocol || RECODE_HOSTNAME_FOR.indexOf(parsed.protocol) >= 0) {
      try {
        parsed.hostname = import_punycode.default.toASCII(parsed.hostname);
      } catch (er) {
      }
    }
  }
  return encode_default(format(parsed));
}
function normalizeLinkText(url) {
  const parsed = parse_default(url, true);
  if (parsed.hostname) {
    if (!parsed.protocol || RECODE_HOSTNAME_FOR.indexOf(parsed.protocol) >= 0) {
      try {
        parsed.hostname = import_punycode.default.toUnicode(parsed.hostname);
      } catch (er) {
      }
    }
  }
  return decode_default(format(parsed), decode_default.defaultChars + "%");
}
function MarkdownIt(presetName, options) {
  if (!(this instanceof MarkdownIt)) {
    return new MarkdownIt(presetName, options);
  }
  if (!options) {
    if (!isString(presetName)) {
      options = presetName || {};
      presetName = "default";
    }
  }
  this.inline = new parser_inline_default();
  this.block = new parser_block_default();
  this.core = new parser_core_default();
  this.renderer = new renderer_default();
  this.linkify = new linkify_it_default();
  this.validateLink = validateLink;
  this.normalizeLink = normalizeLink;
  this.normalizeLinkText = normalizeLinkText;
  this.utils = utils_exports;
  this.helpers = assign2({}, helpers_exports);
  this.options = {};
  this.configure(presetName);
  if (options) {
    this.set(options);
  }
}
MarkdownIt.prototype.set = function(options) {
  assign2(this.options, options);
  return this;
};
MarkdownIt.prototype.configure = function(presets) {
  const self = this;
  if (isString(presets)) {
    const presetName = presets;
    presets = config[presetName];
    if (!presets) {
      throw new Error('Wrong `markdown-it` preset "' + presetName + '", check name');
    }
  }
  if (!presets) {
    throw new Error("Wrong `markdown-it` preset, can't be empty");
  }
  if (presets.options) {
    self.set(presets.options);
  }
  if (presets.components) {
    Object.keys(presets.components).forEach(function(name) {
      if (presets.components[name].rules) {
        self[name].ruler.enableOnly(presets.components[name].rules);
      }
      if (presets.components[name].rules2) {
        self[name].ruler2.enableOnly(presets.components[name].rules2);
      }
    });
  }
  return this;
};
MarkdownIt.prototype.enable = function(list2, ignoreInvalid) {
  let result = [];
  if (!Array.isArray(list2)) {
    list2 = [list2];
  }
  ["core", "block", "inline"].forEach(function(chain) {
    result = result.concat(this[chain].ruler.enable(list2, true));
  }, this);
  result = result.concat(this.inline.ruler2.enable(list2, true));
  const missed = list2.filter(function(name) {
    return result.indexOf(name) < 0;
  });
  if (missed.length && !ignoreInvalid) {
    throw new Error("MarkdownIt. Failed to enable unknown rule(s): " + missed);
  }
  return this;
};
MarkdownIt.prototype.disable = function(list2, ignoreInvalid) {
  let result = [];
  if (!Array.isArray(list2)) {
    list2 = [list2];
  }
  ["core", "block", "inline"].forEach(function(chain) {
    result = result.concat(this[chain].ruler.disable(list2, true));
  }, this);
  result = result.concat(this.inline.ruler2.disable(list2, true));
  const missed = list2.filter(function(name) {
    return result.indexOf(name) < 0;
  });
  if (missed.length && !ignoreInvalid) {
    throw new Error("MarkdownIt. Failed to disable unknown rule(s): " + missed);
  }
  return this;
};
MarkdownIt.prototype.use = function(plugin) {
  const args = [this].concat(Array.prototype.slice.call(arguments, 1));
  plugin.apply(plugin, args);
  return this;
};
MarkdownIt.prototype.parse = function(src, env) {
  if (typeof src !== "string") {
    throw new Error("Input data should be a String");
  }
  const state = new this.core.State(src, this, env);
  this.core.process(state);
  return state.tokens;
};
MarkdownIt.prototype.render = function(src, env) {
  env = env || {};
  return this.renderer.render(this.parse(src, env), this.options, env);
};
MarkdownIt.prototype.parseInline = function(src, env) {
  const state = new this.core.State(src, this, env);
  state.inlineMode = true;
  this.core.process(state);
  return state.tokens;
};
MarkdownIt.prototype.renderInline = function(src, env) {
  env = env || {};
  return this.renderer.render(this.parseInline(src, env), this.options, env);
};
var lib_default = MarkdownIt;

// node_modules/markdown-it-mark/index.mjs
function ins_plugin(md2) {
  function tokenize(state, silent) {
    const start = state.pos;
    const marker = state.src.charCodeAt(start);
    if (silent) {
      return false;
    }
    if (marker !== 61) {
      return false;
    }
    const scanned = state.scanDelims(state.pos, true);
    let len = scanned.length;
    const ch = String.fromCharCode(marker);
    if (len < 2) {
      return false;
    }
    if (len % 2) {
      const token = state.push("text", "", 0);
      token.content = ch;
      len--;
    }
    for (let i = 0; i < len; i += 2) {
      const token = state.push("text", "", 0);
      token.content = ch + ch;
      if (!scanned.can_open && !scanned.can_close) {
        continue;
      }
      state.delimiters.push({
        marker,
        length: 0,
        // disable "rule of 3" length checks meant for emphasis
        jump: i / 2,
        // 1 delimiter = 2 characters
        token: state.tokens.length - 1,
        end: -1,
        open: scanned.can_open,
        close: scanned.can_close
      });
    }
    state.pos += scanned.length;
    return true;
  }
  function postProcess3(state, delimiters) {
    const loneMarkers = [];
    const max = delimiters.length;
    for (let i = 0; i < max; i++) {
      const startDelim = delimiters[i];
      if (startDelim.marker !== 61) {
        continue;
      }
      if (startDelim.end === -1) {
        continue;
      }
      const endDelim = delimiters[startDelim.end];
      const token_o = state.tokens[startDelim.token];
      token_o.type = "mark_open";
      token_o.tag = "mark";
      token_o.nesting = 1;
      token_o.markup = "==";
      token_o.content = "";
      const token_c = state.tokens[endDelim.token];
      token_c.type = "mark_close";
      token_c.tag = "mark";
      token_c.nesting = -1;
      token_c.markup = "==";
      token_c.content = "";
      if (state.tokens[endDelim.token - 1].type === "text" && state.tokens[endDelim.token - 1].content === "=") {
        loneMarkers.push(endDelim.token - 1);
      }
    }
    while (loneMarkers.length) {
      const i = loneMarkers.pop();
      let j2 = i + 1;
      while (j2 < state.tokens.length && state.tokens[j2].type === "mark_close") {
        j2++;
      }
      j2--;
      if (i !== j2) {
        const token = state.tokens[j2];
        state.tokens[j2] = state.tokens[i];
        state.tokens[i] = token;
      }
    }
  }
  md2.inline.ruler.before("emphasis", "mark", tokenize);
  md2.inline.ruler2.before("emphasis", "mark", function(state) {
    let curr;
    const tokens_meta = state.tokens_meta;
    const max = (state.tokens_meta || []).length;
    postProcess3(state, state.delimiters);
    for (curr = 0; curr < max; curr++) {
      if (tokens_meta[curr] && tokens_meta[curr].delimiters) {
        postProcess3(state, tokens_meta[curr].delimiters);
      }
    }
  });
}

// src/mindmap/markdown.ts
var import_yaml = __toESM(require_dist(), 1);
var md = new lib_default({ html: true, breaks: true }).use(ins_plugin);
var FRONT_MATTER = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;
var MAGIC_COMMENT = /^<!--\s*markmap:\s*(\w+)\s*-->$/;
var WIKI_OR_MATH = /\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]|\$([^$\n]+?)\$/g;
var TASK = /^\[([ xX])\][ \t]+/;
var NUMERIC_OPTIONS = [
  "initialExpandLevel",
  "colorFreezeLevel",
  "maxWidth",
  "spacingHorizontal",
  "spacingVertical",
  "paddingX",
  "nodeMinHeight"
];
function sameStyle(a, b) {
  return !a.bold === !b.bold && !a.italic === !b.italic && !a.code === !b.code && !a.strike === !b.strike && !a.mark === !b.mark && !a.math === !b.math && a.link === b.link;
}
function pushRun(runs, text2, style) {
  if (!text2) return;
  const last = runs[runs.length - 1];
  if (last && sameStyle(last, style)) last.text += text2;
  else runs.push({ ...style, text: text2 });
}
function splitExtras(runs) {
  const out = [];
  for (const run2 of runs) {
    if (run2.code || run2.math || run2.link) {
      pushRun(out, run2.text, styleOf(run2));
      continue;
    }
    const style = styleOf(run2);
    let at2 = 0;
    for (const m of run2.text.matchAll(WIKI_OR_MATH)) {
      pushRun(out, run2.text.slice(at2, m.index), style);
      if (m[3] !== void 0) pushRun(out, m[3], { ...style, math: true });
      else pushRun(out, (m[2] ?? m[1]).trim(), { ...style, link: `wiki:${m[1].trim()}` });
      at2 = m.index + m[0].length;
    }
    pushRun(out, run2.text.slice(at2), style);
  }
  return out;
}
function styleOf(run2) {
  const { text: _text, ...style } = run2;
  return style;
}
function inlineOf(token) {
  const runs = [];
  let fold = 0;
  const style = {};
  const links = [];
  for (const t of token?.children ?? []) {
    switch (t.type) {
      case "text":
        pushRun(runs, t.content, style);
        break;
      case "softbreak":
      case "hardbreak":
        pushRun(runs, "\n", style);
        break;
      case "code_inline":
        pushRun(runs, t.content, { ...style, code: true });
        break;
      case "strong_open":
      case "strong_close":
        style.bold = t.type === "strong_open" || void 0;
        break;
      case "em_open":
      case "em_close":
        style.italic = t.type === "em_open" || void 0;
        break;
      case "s_open":
      case "s_close":
        style.strike = t.type === "s_open" || void 0;
        break;
      case "mark_open":
      case "mark_close":
        style.mark = t.type === "mark_open" || void 0;
        break;
      case "link_open":
        links.push(style.link);
        style.link = t.attrGet("href") ?? void 0;
        break;
      case "link_close":
        style.link = links.pop();
        break;
      case "image":
        pushRun(runs, t.content || "image", style);
        break;
      case "html_inline": {
        const magic = MAGIC_COMMENT.exec(t.content.trim())?.[1];
        if (magic === "foldAll") fold = 2;
        else if (magic === "fold" && fold === 0) fold = 1;
        else if (/^<br\s*\/?>$/i.test(t.content)) pushRun(runs, "\n", style);
        break;
      }
    }
  }
  for (const key of Object.keys(style)) if (style[key] === void 0) delete style[key];
  const cleaned = splitExtras(runs.map((r) => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== void 0))));
  const last = cleaned[cleaned.length - 1];
  if (last) {
    last.text = last.text.replace(/[ \t]+$/, "");
    if (!last.text) cleaned.pop();
  }
  return { runs: cleaned, fold };
}
function onlyImage(token) {
  const kids = (token?.children ?? []).filter((t) => !(t.type === "text" && !t.content.trim()));
  return kids.length === 1 && kids[0].type === "image" ? kids[0] : void 0;
}
function frontMatter(source) {
  const m = FRONT_MATTER.exec(source);
  if (!m) return { body: source, offset: 0, options: {} };
  const offset = m[0].split("\n").length - (m[0].endsWith("\n") ? 1 : 0);
  let data;
  try {
    data = (0, import_yaml.parse)(m[1]);
  } catch {
    data = void 0;
  }
  const record = data && typeof data === "object" ? data : {};
  const raw = record.markmap && typeof record.markmap === "object" ? record.markmap : {};
  const options = {};
  const layout = MAP_STYLES.find((style) => style === raw.layout);
  if (layout) options.layout = layout;
  for (const key of NUMERIC_OPTIONS) {
    const value = raw[key];
    if (typeof value === "number" && Number.isFinite(value)) options[key] = value;
  }
  const color = raw.color;
  if (typeof color === "string") options.color = [color];
  else if (Array.isArray(color) && color.every((c) => typeof c === "string")) options.color = color;
  const title = typeof record.title === "string" ? record.title : void 0;
  return { body: source.slice(m[0].length), offset, title, options };
}
function buildTree(tokens, offset) {
  const node = (kind, line, extra = {}) => ({
    id: "",
    kind,
    runs: [],
    fold: 0,
    line: line + offset,
    children: [],
    ...extra
  });
  const root = node("root", 0);
  root.line = 0;
  const headings = [{ level: 0, node: root }];
  const items = [];
  const lists = [];
  const container = () => items[items.length - 1]?.node ?? headings[headings.length - 1].node;
  const lineOf = (t) => t.map?.[0] ?? 0;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    switch (t.type) {
      case "heading_open": {
        const level = Number(t.tag.slice(1));
        while (headings[headings.length - 1].level >= level) headings.pop();
        const { runs, fold } = inlineOf(tokens[i + 1]);
        const h2 = node("heading", lineOf(t), { runs, fold, level });
        headings[headings.length - 1].node.children.push(h2);
        headings.push({ level, node: h2 });
        i += 2;
        break;
      }
      case "bullet_list_open":
      case "ordered_list_open":
        lists.push({ ordered: t.type === "ordered_list_open", next: Number(t.attrGet("start") ?? 1) });
        break;
      case "bullet_list_close":
      case "ordered_list_close":
        lists.pop();
        break;
      case "list_item_open": {
        const li = node("item", lineOf(t));
        container().children.push(li);
        const list2 = lists[lists.length - 1];
        if (list2?.ordered) li.runs.push({ text: `${list2.next++}. ` });
        items.push({ node: li, labelled: false });
        break;
      }
      case "list_item_close":
        items.pop();
        break;
      case "paragraph_open": {
        const inline2 = tokens[i + 1];
        const item = items[items.length - 1];
        if (item && !item.labelled) {
          item.labelled = true;
          const { runs, fold } = inlineOf(inline2);
          const task = runs[0] && !runs[0].code ? TASK.exec(runs[0].text) : null;
          if (task) {
            item.node.checked = task[1] !== " ";
            runs[0].text = runs[0].text.slice(task[0].length);
            if (!runs[0].text) runs.shift();
          }
          item.node.runs.push(...runs);
          item.node.fold = fold;
        } else {
          const image2 = onlyImage(inline2);
          if (image2) {
            container().children.push(
              node("image", lineOf(t), { runs: [{ text: image2.content || "image" }], src: image2.attrGet("src") ?? "" })
            );
          }
        }
        i += 2;
        break;
      }
      case "fence":
      case "code_block": {
        const lines = t.content.replace(/\n$/, "").split("\n");
        const lang = t.type === "fence" ? t.info.trim().split(/\s+/)[0] ?? "" : "";
        container().children.push(node("code", lineOf(t), { code: { lang, lines } }));
        if (items.length) items[items.length - 1].labelled = true;
        break;
      }
      case "table_open": {
        const header = [];
        const rows = [];
        const align = [];
        let row;
        let inHead = false;
        let j2 = i + 1;
        for (; j2 < tokens.length && tokens[j2].type !== "table_close"; j2++) {
          const c = tokens[j2];
          if (c.type === "thead_open") inHead = true;
          else if (c.type === "thead_close") inHead = false;
          else if (c.type === "tr_open") row = inHead ? header : [];
          else if (c.type === "tr_close" && row && !inHead) rows.push(row);
          else if (c.type === "th_open" || c.type === "td_open") {
            if (c.type === "th_open") {
              const a = /text-align:(left|center|right)/.exec(c.attrGet("style") ?? "")?.[1];
              align.push(a ?? null);
            }
            row?.push(inlineOf(tokens[j2 + 1]).runs);
          }
        }
        container().children.push(node("table", lineOf(t), { table: { header, rows, align } }));
        if (items.length) items[items.length - 1].labelled = true;
        i = j2;
        break;
      }
      case "blockquote_open": {
        let depth = 1;
        while (depth > 0 && ++i < tokens.length) {
          if (tokens[i].type === "blockquote_open") depth++;
          else if (tokens[i].type === "blockquote_close") depth--;
        }
        break;
      }
    }
  }
  return root;
}
function clean2(root, title) {
  let r = root;
  while (r.runs.length === 0 && r.children.length === 1) r = r.children[0];
  while (r.children.length === 1 && r.children[0].runs.length === 0 && r.children[0].kind === "heading") {
    r = { ...r, children: r.children[0].children };
  }
  if (r.runs.length === 0 && title) r = { ...r, runs: [{ text: title }] };
  return { ...r, kind: "root" };
}
function assignIds(node, id) {
  node.id = id;
  const seen = /* @__PURE__ */ new Map();
  for (const child of node.children) {
    const text2 = child.kind === "code" ? child.code?.lines.join("\n") ?? "" : child.kind === "table" ? JSON.stringify(child.table?.header) : plainText(child.runs);
    const key = `${child.kind}:${createHash2("sha1").update(text2).digest("base64url").slice(0, 11)}`;
    const n2 = seen.get(key) ?? 0;
    seen.set(key, n2 + 1);
    assignIds(child, `${id}/${key}${n2 ? `~${n2}` : ""}`);
  }
}
function parseMarkdown(source) {
  const fm = frontMatter(source);
  const root = clean2(buildTree(md.parse(fm.body, {}), fm.offset), fm.title);
  assignIds(root, "root");
  return { root, options: fm.options, bodyLine: fm.offset, ...fm.title ? { title: fm.title } : {} };
}

// src/mindmap/reading.ts
import { stripVTControlCharacters as stripVTControlCharacters3 } from "node:util";
var NEWLINE = /\r\n?|\n/;
var FENCE = /^\s*(`{3,}|~{3,})/;
var DEFINITION = /^ {0,3}\[(?!\^)[^\]]+\]:\s*\S+(?:\s+["'(].*)?\s*$/;
function indentOf(line) {
  let columns = 0;
  for (const ch of line) {
    if (ch === " ") columns++;
    else if (ch === "	") columns += 4 - columns % 4;
    else break;
  }
  return columns;
}
function passages(source, doc) {
  const lines = source.split(NEWLINE);
  const definitions = lines.filter((line) => DEFINITION.test(line)).join("\n");
  const nodes = [];
  const visit = (node) => {
    nodes.push(node);
    node.children.forEach(visit);
  };
  doc.root.children.forEach(visit);
  nodes.sort((a, b) => a.line - b.line);
  nodes.unshift(doc.root);
  return nodes.map((node, i) => {
    const line = i === 0 ? doc.bodyLine : node.line;
    const own = lines.slice(line, nodes[i + 1]?.line ?? lines.length);
    const first = own.find((l3) => l3.trim()) ?? "";
    const indented = node.kind === "code" && !FENCE.test(first);
    const margin = indentOf(first) - (indented ? 4 : 0);
    const text2 = own.map((l3) => " ".repeat(Math.max(0, indentOf(l3) - margin)) + l3.replace(/^[ \t]*/, "")).join("\n").trimEnd();
    return { node, line, text: text2 && definitions && node.kind !== "code" ? `${text2}

${definitions}` : text2 };
  });
}
function passageRows(passage, width, theme) {
  const rows = markdownLines(safeText(passage.text), width, theme);
  while (rows.length && !stripVTControlCharacters3(rows[rows.length - 1]).trim()) rows.pop();
  return rows;
}

// src/mindmap/structure.ts
function structureLayout(layout) {
  const widths = /* @__PURE__ */ new Map();
  const gaps = /* @__PURE__ */ new Map();
  for (const box of layout.order) {
    widths.set(box.depth, Math.max(widths.get(box.depth) ?? 0, box.width));
    if (box.parent) {
      const gap = box.x - box.parent.x - box.parent.width;
      gaps.set(box.depth, Math.max(gaps.get(box.depth) ?? 0, gap));
    }
  }
  const columns = /* @__PURE__ */ new Map([[layout.root.depth, layout.root.x]]);
  const depths = [...widths.keys()].sort((a, b) => a - b);
  for (const depth of depths) {
    if (depth === layout.root.depth) continue;
    const previous = depth - 1;
    columns.set(depth, (columns.get(previous) ?? layout.root.x) + (widths.get(previous) ?? 0) + (gaps.get(depth) ?? 0));
  }
  const byId = /* @__PURE__ */ new Map();
  const copy = (box, parent) => {
    const next = { ...box, parent, children: [], x: columns.get(box.depth) ?? box.x };
    byId.set(next.node.id, next);
    next.children = box.children.map((child) => copy(child, next));
    return next;
  };
  const root = copy(layout.root, void 0);
  const order = layout.order.map((box) => byId.get(box.node.id));
  return { root, order, byId, ...bounds(order) };
}

// src/mindmap/view.ts
var FALLBACK_CELL = { w: 10, h: 20 };
var ZOOM_STEP = 1.25;
var ZOOM_MIN = 0.3;
var ZOOM_MAX = 3;
var SIDE_PANE_COLUMNS = 120;
var PAN_STEP = 0.25;
var MAP_HINTS = [
  hint("\u5F80\u4E0B\u8BFB", MAP.read),
  hint("\u9605\u8BFB\u680F", MAP.pane),
  hint("\u5168\u90E8\u6309\u952E", MAP.help),
  hint("\u8FD4\u56DE", MAP.back),
  hint("\u9009\u8282\u70B9", MAP.up, MAP.down, MAP.left, MAP.right),
  hint("\u8DF3\u8F6C", MAP.tags),
  hint("\u5168\u56FE", MAP.overview),
  hint("\u6298\u53E0", MAP.fold),
  hint("\u5E73\u79FB", MAP.panLeft, MAP.panDown, MAP.panUp, MAP.panRight),
  hint("\u7F29\u653E", MAP.zoomIn, MAP.zoomOut),
  hint("\u641C\u7D22", MAP.search)
].join(" \xB7 ");
var PANE_HINTS = [
  hint("\u5F80\u4E0B\u8BFB / \u5F80\u56DE\u8BFB", MAP.read, MAP.readBack),
  hint("\u5173\u95ED\u9605\u8BFB\u680F", MAP.pane),
  hint("\u5168\u90E8\u6309\u952E", MAP.help),
  hint("\u7FFB\u9875", MAP.pageUp, MAP.pageDown),
  hint("\u9009\u8282\u70B9", MAP.up, MAP.down, MAP.left, MAP.right)
].join(" \xB7 ");
var HELP_HINTS = [hint("\u6EDA\u52A8", MAP.up, MAP.down), hint("\u5173\u95ED\u6309\u952E\u8868", MAP.help, MAP.back)].join(" \xB7 ");
var STYLE_NAMES = { balanced: "\u5747\u8861\u5F0F", branch: "\u679D\u5E72\u5F0F", tree: "\u7ED3\u6784\u6811", fishbone: "\u9C7C\u9AA8\u56FE", classic: "\u7ECF\u5178" };
var EMPTY_NOTE = "\u6CA1\u6709\u53EF\u663E\u793A\u7684\u8282\u70B9\uFF08\u5BFC\u56FE\u53EA\u53D6\u6807\u9898\u3001\u5217\u8868\u3001\u4EE3\u7801\u5757\u3001\u8868\u683C\u548C\u56FE\u7247\uFF09";
function allIds(root, out = /* @__PURE__ */ new Set()) {
  out.add(root.id);
  for (const child of root.children) allIds(child, out);
  return out;
}
function truecolor(hex, text2) {
  const n2 = Number.parseInt(hex.slice(1), 16);
  return `\x1B[38;2;${n2 >> 16 & 255};${n2 >> 8 & 255};${n2 & 255}m${text2}\x1B[39m`;
}
function paintWith(theme) {
  return (text2, a) => {
    if (!a) return text2;
    if (a.role === "line") return truecolor(a.color, text2);
    if (a.role === "tag") return theme.style("strong mark", text2);
    const s = a.style;
    const tokens = [
      a.role === "root" || s?.bold ? "strong" : "",
      a.role === "code" || s?.code ? "code" : "",
      s?.italic || s?.math ? "em" : "",
      s?.strike ? "strike" : "",
      s?.link ? "link underline" : "",
      a.role === "more" ? "muted" : "",
      a.selected ? "inverse" : a.match || s?.mark ? "mark" : ""
    ].filter(Boolean).join(" ");
    return tokens ? theme.style(tokens, text2) : text2;
  };
}
function svgColours(theme, cards) {
  const hex = (key, fallback) => {
    try {
      return theme.has(key) ? theme.hex(key) : fallback;
    } catch {
      return fallback;
    }
  };
  const text2 = hex("text", theme.dark ? "#eeeeee" : "#333333");
  return {
    ...(cards ? cardColours : markmapColours)(text2, theme.dark),
    muted: hex("muted", text2),
    accent: hex("accent", "#4ea1ff"),
    mark: hex("warning", "#f0c040")
  };
}
function pageColour(theme) {
  const rgb = activeTerminalDriver()?.capabilities.background;
  if (rgb) return `rgb(${rgb.r},${rgb.g},${rgb.b})`;
  return theme.dark ? "#1a1b26" : "#ffffff";
}
async function showMindmap(ctx, file, register) {
  let source;
  try {
    source = (await boundedRead(file, TEXT_LIMIT)).toString("utf8");
  } catch (error) {
    ctx.ui.notify(`\u65E0\u6CD5\u8BFB\u53D6 ${file}\uFF1A${error instanceof Error ? error.message : String(error)}`, "error");
    return;
  }
  const label = path4.relative(ctx.cwd, file) || file;
  let closed = false;
  let stopWatching;
  try {
    await ctx.ui.custom(
      (ui, theme, _keybindings, done) => {
        const first = parseMarkdown(source);
        const doc = signal({ ...first, source });
        const tree = computed(() => doc().root);
        const override = signal(void 0);
        const style = computed(() => override() ?? doc().options.layout ?? "balanced");
        const colours = computed(() => {
          const options = doc().options;
          if (style() === "classic") return nodeColours(tree(), options);
          return nodeColours(tree(), { colorFreezeLevel: 2, ...options }, theme.dark ? CARD_PALETTE.dark : CARD_PALETTE.light);
        });
        const collapsed = signal(initialFolded(first.root, first.options));
        let known = allIds(first.root);
        const selectedId = signal("root");
        const search = signal({ typing: false, query: "" });
        const isEmpty2 = (d) => d.root.children.length === 0 && d.root.runs.length === 0;
        const status = signal(isEmpty2(first) ? EMPTY_NOTE : "");
        const caps = activeTerminalDriver()?.capabilities;
        const cell = caps?.cell ?? FALLBACK_CELL;
        const canDraw = Boolean(caps?.images);
        const mode = signal(canDraw ? "image" : "text");
        const zoom = signal(1);
        const overview = signal(false);
        const scale = () => {
          if (!overview()) return zoom() * cell.h / LINE_PX;
          const { columns, rows } = areas().map;
          return Math.min(cell.h / LINE_PX, fitScale(pxLayout(), columns * cell.w, rows * cell.h));
        };
        const percent = () => `${Math.round(scale() * LINE_PX * 100 / cell.h)}%`;
        const textLayout = computed(() => layoutTree(tree(), collapsed(), colours()));
        const pxLayout = computed(() => {
          const options = flexOptions(doc().options, style());
          const base = flexLayout(tree(), collapsed(), colours(), options);
          switch (style()) {
            case "balanced":
              return balancedLayout(base, options.levels[1].gapY);
            case "tree":
              return structureLayout(base);
            case "fishbone":
              return fishboneLayout(base);
            default:
              return base;
          }
        });
        const nav = () => mode() === "image" ? pxLayout() : textLayout();
        const parents = computed(() => parentIndex(tree()));
        const matches = computed(() => {
          const q2 = search().query.toLowerCase();
          const ids = [];
          if (!q2) return ids;
          const visit = (n2) => {
            if (displayText(n2).toLowerCase().includes(q2)) ids.push(n2.id);
            n2.children.forEach(visit);
          };
          visit(tree());
          return ids;
        });
        const matchSet = computed(() => new Set(matches()));
        const selectedIn = (l3) => {
          let id = selectedId();
          while (id && !l3.byId.has(id)) id = parents().get(id)?.id;
          return l3.byId.get(id ?? "root") ?? l3.root;
        };
        const selected = () => selectedIn(nav());
        const reading = signal(false);
        const areas = computed(() => {
          const { columns, rows } = ui.size();
          const body = Math.max(1, rows - 3);
          if (!reading()) return { map: { columns, rows: body }, pane: void 0 };
          const beside2 = Math.floor(columns * 0.45);
          if (columns >= SIDE_PANE_COLUMNS && (mode() === "text" || caps?.images === "kitty" && drawnAsCells(columns - beside2, body))) {
            return { map: { columns: columns - beside2, rows: body }, pane: { columns: beside2, rows: body, side: true } };
          }
          const below2 = Math.floor(body / 2);
          return { map: { columns, rows: body - below2 }, pane: { columns, rows: below2, side: false } };
        });
        const panned = signal(false);
        const scrolled = signal(0);
        let textScroll = { top: 0, left: 0 };
        const textView = () => {
          scrolled();
          const l3 = textLayout();
          const { columns: width, rows: height } = areas().map;
          const view = follow(l3, { ...textScroll, width, height }, panned() ? void 0 : selectedIn(l3));
          textScroll = { top: view.top, left: view.left };
          return view;
        };
        let pxScroll;
        const pxView = () => {
          scrolled();
          const l3 = pxLayout();
          const { columns, rows } = areas().map;
          const width = columns * cell.w / scale();
          const height = rows * cell.h / scale();
          const target = panned() ? void 0 : selectedIn(l3);
          const view = pxScroll ? followBox(l3, { ...pxScroll, width, height }, target) : initialView(l3, width, height);
          pxScroll = view;
          return view;
        };
        const pan = (x2, y2) => {
          if (mode() === "image") {
            const view = pxView();
            pxScroll = { ...view, left: view.left + x2 * view.width, top: view.top + y2 * view.height };
          } else {
            const view = textView();
            textScroll = { left: view.left + Math.round(x2 * view.width), top: view.top + Math.round(y2 * view.height) };
          }
          panned.set(true);
          scrolled.set(scrolled() + 1);
        };
        const centre = () => {
          if (mode() === "image") {
            const view = pxView();
            pxScroll = initialView(pxLayout(), view.width, view.height, selectedIn(pxLayout()));
          } else {
            const { width, height } = textView();
            const p = selectedIn(textLayout());
            textScroll = { left: Math.round(p.x + p.w / 2 - width / 2), top: Math.round(p.y - height / 2) };
          }
          panned.set(false);
          scrolled.set(scrolled() + 1);
        };
        const paneTop = signal(0);
        const lastChild = /* @__PURE__ */ new Map();
        const select = (id, top = 0) => {
          for (let at2 = id, p = parents().get(at2); p; at2 = p.id, p = parents().get(at2)) lastChild.set(p.id, at2);
          selectedId.set(id);
          paneTop.set(top);
          panned.set(false);
        };
        const fold = (next) => {
          collapsed.set(next);
          panned.set(false);
        };
        const reveal = (id, top = 0) => {
          const next = new Set(collapsed());
          for (let p = parents().get(id); p; p = parents().get(p.id)) next.delete(p.id);
          fold(next);
          select(id, top);
        };
        const origins = [];
        const leap = (id) => {
          const from = selected().node.id;
          if (from !== id) origins.push({ id: from, top: paneTop() });
          status.set("");
          reveal(id);
        };
        const retreat = () => {
          let origin = origins.pop();
          while (origin && (origin.id === selected().node.id || !parents().has(origin.id))) origin = origins.pop();
          status.set(origin ? "" : "\u6CA1\u6709\u66F4\u65E9\u7684\u8DF3\u8F6C");
          if (origin) reveal(origin.id, origin.top);
        };
        const branch = (dir) => {
          let id = selected().node.id;
          for (let p = parents().get(id); p && p !== tree(); p = parents().get(id)) id = p.id;
          const next = tree().children[tree().children.findIndex((b) => b.id === id) + dir];
          if (next) leap(next.id);
          else status.set(dir > 0 ? "\u5DF2\u662F\u6700\u540E\u4E00\u4E2A\u4E3B\u5206\u652F" : "\u524D\u9762\u6CA1\u6709\u4E3B\u5206\u652F");
        };
        const typed = signal(void 0);
        const tags = computed(() => {
          if (typed() === void 0) return void 0;
          const { id } = selected().node;
          return mode() === "image" ? pictureTags(pxLayout(), pxView(), cell.h / scale(), id) : textTags(textLayout(), textView(), id);
        });
        const openTags = computed(() => {
          const all = tags();
          return all && new Map([...all].filter(([, tag]) => tag.startsWith(typed() ?? "")));
        });
        const onTagKey = (key, soFar) => {
          if (key.kind === "repeat") return true;
          const letter = /^[a-z]$/i.test(key.text ?? "") && !/^(ctrl|alt|super)\+/.test(key.id) ? key.text.toLowerCase() : "";
          if (letter) {
            const next = soFar + letter;
            const left = [...openTags()].filter(([, tag]) => tag.startsWith(next));
            if (left[0]?.[1] === next) {
              typed.set(void 0);
              leap(left[0][0]);
            } else if (left.length) typed.set(next);
            else status.set(`\u6CA1\u6709\u6807\u7B7E ${next}`);
            return true;
          }
          typed.set(key.id === "backspace" && soFar ? soFar.slice(0, -1) : void 0);
          return key.id === "backspace" || key.id === "escape" || key.id === "ctrl+g";
        };
        const book = computed(() => passages(doc().source, doc()));
        const place = computed(() => {
          const { id } = selected().node;
          return book().findIndex((p) => p.node.id === id);
        });
        const paneRows = computed(() => {
          const { pane } = areas();
          return pane ? passageRows(book()[place()], Math.max(1, pane.columns - (pane.side ? 3 : 2)), theme) : [];
        });
        const paneHeight = () => Math.max(1, (areas().pane?.rows ?? 0) - 1);
        const paneOffset = () => Math.max(0, Math.min(paneTop(), paneRows().length - paneHeight()));
        const scrollPane = (dir) => {
          const from = paneOffset();
          paneTop.set(from + dir * Math.max(1, paneHeight() - 1));
          paneTop.set(paneOffset());
          return paneOffset() !== from;
        };
        const read = (dir) => {
          status.set("");
          if (!reading()) {
            reading.set(true);
            return;
          }
          if (scrollPane(dir)) return;
          let i = place() + dir;
          while (book()[i]?.text === "") i += dir;
          const next = book()[i];
          if (next) reveal(next.node.id, dir > 0 ? 0 : Infinity);
          else status.set(dir > 0 ? "\u5DF2\u8BFB\u5230\u672B\u5C3E" : "\u5DF2\u5728\u5F00\u5934");
        };
        const jump = (step) => {
          const ids = matches();
          if (ids.length === 0) {
            status.set(search().query ? `\u6CA1\u6709\u5339\u914D\u201C${search().query}\u201D` : "");
            return;
          }
          const cur = ids.indexOf(selectedId());
          const next = ids[(cur + step + ids.length) % ids.length];
          leap(next);
          status.set(`\u5339\u914D ${ids.indexOf(next) + 1}/${ids.length}`);
        };
        const toggle = (id) => {
          const next = new Set(collapsed());
          if (next.has(id)) next.delete(id);
          else next.add(id);
          fold(next);
        };
        let revision = 0;
        const reload = async () => {
          const mine = ++revision;
          try {
            const bytes = await boundedRead(file, TEXT_LIMIT);
            if (closed || mine !== revision) return;
            const text2 = bytes.toString("utf8");
            const next = parseMarkdown(text2);
            const ids = allIds(next.root);
            const folded = initialFolded(next.root, next.options);
            const keep = /* @__PURE__ */ new Set();
            for (const id of collapsed()) if (ids.has(id)) keep.add(id);
            for (const id of folded) if (!known.has(id)) keep.add(id);
            known = ids;
            if (next.options.layout !== doc().options.layout) {
              override.set(void 0);
              pxScroll = void 0;
              panned.set(false);
            }
            collapsed.set(keep);
            doc.set({ ...next, source: text2 });
            status.set(isEmpty2(next) ? EMPTY_NOTE : `\u5DF2\u540C\u6B65 ${(/* @__PURE__ */ new Date()).toLocaleTimeString()}`);
          } catch (error) {
            if (closed || mine !== revision) return;
            status.set(`\u8BFB\u53D6\u5931\u8D25\uFF1A${error instanceof Error ? error.message : String(error)}`);
          }
        };
        stopWatching = watchPath(file, reload);
        const raster = signal(void 0);
        const palettes = { classic: svgColours(theme, false), cards: svgColours(theme, true) };
        let generation = 0;
        let lastSvg = "";
        const held = [];
        effect(() => {
          if (mode() !== "image") return;
          const view = pxView();
          const w = areas().map.columns * cell.w;
          const h2 = areas().map.rows * cell.h;
          const palette = style() === "classic" ? palettes.classic : palettes.cards;
          const labels = openTags();
          const jumps = labels && { labels, row: cell.h / scale() };
          const svg = mindmapSvg(pxLayout(), view, { w, h: h2 }, selectedIn(pxLayout()).node.id, matchSet(), palette, style(), void 0, jumps);
          if (svg === lastSvg) return;
          lastSvg = svg;
          if (w * h2 > MAX_RASTER_PIXELS) {
            status.set("\u7A97\u53E3\u8D85\u51FA\u5149\u6805\u4E0A\u9650\uFF0C\u6539\u7528\u6587\u5B57\u89C6\u56FE");
            mode.set("text");
            return;
          }
          const mine = ++generation;
          rasterizeSvg2(new TextEncoder().encode(svg), w, h2, 1, { widthPx: cell.w, heightPx: cell.h }).then(
            (png) => {
              if (closed || mine !== generation) return;
              const png32 = new DataView(png.buffer, png.byteOffset, png.byteLength);
              const blob = registerBlob(png, "image/png");
              const seen = held.indexOf(blob);
              if (seen >= 0) held.splice(seen, 1);
              held.push(blob);
              while (held.length > 2) releaseBlob(held.shift());
              raster.set({ blob, w: png32.getUint32(16), h: png32.getUint32(20) });
            },
            (error) => {
              if (closed || mine !== generation) return;
              status.set(`\u7ED8\u56FE\u5931\u8D25\uFF0C\u6539\u7528\u6587\u5B57\u89C6\u56FE\uFF1A${error instanceof Error ? error.message : String(error)}`);
              mode.set("text");
            }
          );
        });
        let exporting = false;
        const exportMap = async () => {
          if (exporting) return;
          if (isEmpty2(doc())) {
            status.set(EMPTY_NOTE);
            return;
          }
          exporting = true;
          status.set("\u6B63\u5728\u5BFC\u51FA PNG\u2026");
          try {
            const palette = style() === "classic" ? palettes.classic : palettes.cards;
            const out = await exportPng(file, pxLayout(), palette, style(), pageColour(theme));
            const small = out.scale < 1 ? `\uFF08\u5730\u56FE\u8FC7\u5927\uFF0C\u5DF2\u7F29\u81F3 ${Math.round(out.scale * 100)}%\uFF0C\u6298\u53E0\u90E8\u5206\u5206\u652F\u53EF\u66F4\u6E05\u6670\uFF09` : "";
            if (!closed) status.set(`\u5DF2\u5BFC\u51FA ${path4.basename(out.file)}${small}`);
          } catch (error) {
            if (!closed) status.set(`\u5BFC\u51FA\u5931\u8D25\uFF1A${error instanceof Error ? error.message : String(error)}`);
          } finally {
            exporting = false;
          }
        };
        const close = () => {
          if (closed) return;
          closed = true;
          for (const blob of held.splice(0)) releaseBlob(blob);
          done();
        };
        register?.(close);
        const onSearchKey = (key) => {
          const s = search();
          if (key.id === "escape" || key.id === "ctrl+g") search.set({ typing: false, query: "" });
          else if (key.id === "ctrl+s" || key.id === "ctrl+r") jump(key.id === "ctrl+s" ? 1 : -1);
          else if (key.id === "enter") {
            search.set({ typing: false, query: s.query });
            jump(1);
          } else if (key.id === "backspace") search.set({ ...s, query: s.query.slice(0, -1) });
          else if (key.text && !key.id.startsWith("ctrl+") && !key.id.startsWith("alt+"))
            search.set({ ...s, query: s.query + key.text });
          return true;
        };
        const setZoom = (factor) => {
          if (mode() !== "image") {
            status.set("\u7F29\u653E\u53EA\u4F5C\u7528\u4E8E\u56FE\u89C6\u56FE");
            return;
          }
          if (overview() && factor < 1) {
            status.set("\u5DF2\u662F\u6574\u5F20\u56FE");
            return;
          }
          const now = scale() * LINE_PX / cell.h;
          const next = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, now * factor));
          const view = pxView();
          const box = selectedIn(pxLayout());
          const x2 = panned() ? view.left + view.width / 2 : box.x + box.width / 2;
          const y2 = panned() ? view.top + view.height / 2 : box.mid;
          const shrink = now / next;
          pxScroll = { ...view, left: x2 - (x2 - view.left) * shrink, top: y2 - (y2 - view.top) * shrink };
          zoom.set(next);
          overview.set(false);
          status.set(`\u7F29\u653E ${percent()}`);
        };
        const toggleOverview = () => {
          if (mode() !== "image") {
            status.set("\u5168\u56FE\u53EA\u4F5C\u7528\u4E8E\u56FE\u89C6\u56FE");
            return;
          }
          overview.set(!overview());
          centre();
          status.set(`${overview() ? "\u6574\u5F20\u56FE" : "\u7F29\u653E"} ${percent()}`);
        };
        const insertReference = () => {
          const reference2 = referenceTo(file, ctx.cwd, book()[place()].line + 1);
          if (!ctx.ui.supportsEditor) status.set("\u8FD9\u4E2A\u4F1A\u8BDD\u6CA1\u6709\u8F93\u5165\u6846");
          else if (!reference2) status.set("\u6587\u4EF6\u540D\u542B\u63A7\u5236\u5B57\u7B26\uFF0C\u4E0D\u80FD\u653E\u8FDB\u8F93\u5165\u6846");
          else {
            ctx.ui.pasteToEditor(`${reference2} `);
            status.set(`\u5DF2\u653E\u8FDB\u8F93\u5165\u6846\uFF1A${reference2}\uFF08\u672A\u53D1\u9001\uFF09`);
          }
        };
        const helpTop = signal(void 0);
        const helpRows = (width) => MAP_HELP.split("\n").flatMap((line) => wrap2(` ${line}`, width));
        const helpHeight = () => Math.max(1, ui.size().rows - 3);
        const scrollHelp = (by) => {
          const last = Math.max(0, helpRows(ui.size().columns).length - helpHeight());
          helpTop.set(Math.max(0, Math.min((helpTop() ?? 0) + by, last)));
        };
        const onKey = (key) => {
          if (key.kind === "release") return false;
          const id = motionId(key.id);
          const is = (binding) => pressed(binding, id, key.text ?? "");
          if (helpTop() !== void 0) {
            if (is(MAP.help) || is(MAP.back)) helpTop.set(void 0);
            else if (is(MAP.up)) scrollHelp(-1);
            else if (is(MAP.down)) scrollHelp(1);
            else if (is(MAP.pageUp) || is(MAP.readBack)) scrollHelp(-helpHeight());
            else if (is(MAP.pageDown) || is(MAP.read)) scrollHelp(helpHeight());
            else return false;
            return true;
          }
          if (search().typing) return onSearchKey(key);
          const soFar = typed();
          if (soFar !== void 0 && onTagKey(key, soFar)) return true;
          const l3 = nav();
          const cur = selectedIn(l3);
          const balanced = mode() === "image" && style() === "balanced";
          const onLeft = (b) => balanced && b.x < l3.root.x;
          const side = balanced ? l3.order.filter((b) => onLeft(b) === onLeft(cur)) : l3.order;
          const vertical = (dir) => {
            for (let i = side.indexOf(cur) + dir; i >= 0 && i < side.length; i += dir) {
              const b = side[i];
              if (b.depth === cur.depth) {
                select(b.node.id);
                break;
              }
            }
          };
          const horizontal = (dir) => {
            const bothWays = balanced && cur === l3.root;
            if (!bothWays && dir !== (onLeft(cur) ? -1 : 1)) {
              if (cur.parent) select(cur.parent.node.id);
              return;
            }
            if (collapsed().has(cur.node.id)) {
              toggle(cur.node.id);
              return;
            }
            const ahead = bothWays ? cur.children.filter((b) => onLeft(b) === dir < 0) : cur.children;
            if (!ahead.length) return;
            const last = ahead.find((b) => b.node.id === lastChild.get(cur.node.id));
            const near = ahead.reduce((a, b) => Math.abs(b.mid - cur.mid) < Math.abs(a.mid - cur.mid) ? b : a);
            select((last ?? near).node.id);
          };
          const arrow = (key2) => {
            const dir = key2 === "up" || key2 === "left" ? -1 : 1;
            if (mode() !== "image" || style() !== "fishbone") {
              if (key2 === "up" || key2 === "down") vertical(dir);
              else horizontal(dir);
              return;
            }
            const box = selectedIn(pxLayout());
            const next = fishboneStep(pxLayout(), box, key2);
            const outwards = box.parent ? box.mid < 0 ? "up" : "down" : "left";
            if (next) select(next.node.id);
            else if (key2 === outwards && collapsed().has(box.node.id)) toggle(box.node.id);
          };
          const move = (go) => {
            const stranded = !panned() ? void 0 : mode() === "image" ? strandedPick(pxLayout(), pxView(), selectedIn(pxLayout())) : strandedPlace(textLayout(), textView(), selectedIn(textLayout()));
            if (stranded) select(stranded.node.id);
            else go();
          };
          const page = (dir) => {
            if (reading()) scrollPane(dir);
            else pan(0, dir * 0.9);
          };
          if (is(MAP.up)) move(() => arrow("up"));
          else if (is(MAP.down)) move(() => arrow("down"));
          else if (is(MAP.left)) move(() => arrow("left"));
          else if (is(MAP.right)) move(() => arrow("right"));
          else if (is(MAP.read)) read(1);
          else if (is(MAP.readBack)) read(-1);
          else if (is(MAP.pane)) reading.set(!reading());
          else if (is(MAP.pageUp)) page(-1);
          else if (is(MAP.pageDown)) page(1);
          else if (is(MAP.branchPrevious)) branch(-1);
          else if (is(MAP.branchNext)) branch(1);
          else if (is(MAP.home)) leap("root");
          else if (is(MAP.end)) leap(l3.order[l3.order.length - 1].node.id);
          else if (is(MAP.tags)) {
            typed.set("");
            status.set("");
            if (!tags().size) {
              typed.set(void 0);
              status.set("\u753B\u9762\u5185\u6CA1\u6709\u5176\u4ED6\u8282\u70B9");
            }
          } else if (is(MAP.retreat)) retreat();
          else if (is(MAP.panUp)) pan(0, -PAN_STEP);
          else if (is(MAP.panDown)) pan(0, PAN_STEP);
          else if (is(MAP.panLeft)) pan(-PAN_STEP, 0);
          else if (is(MAP.panRight)) pan(PAN_STEP, 0);
          else if (is(MAP.centre)) centre();
          else if (is(MAP.zoomIn)) setZoom(ZOOM_STEP);
          else if (is(MAP.zoomOut)) setZoom(1 / ZOOM_STEP);
          else if (is(MAP.overview)) toggleOverview();
          else if (is(MAP.fold)) {
            if (cur.node.children.length > 0) toggle(cur.node.id);
          } else if (is(MAP.only)) {
            if (cur.parent) fold(onlyBranch(cur.node.id, parents()));
            else status.set("\u5148\u9009\u4E2D\u4E00\u4E2A\u5206\u652F");
          } else if (is(MAP.levels)) fold(collapseFromDepth(tree(), Number(key.text)));
          else if (is(MAP.expandAll)) fold(/* @__PURE__ */ new Set());
          else if (is(MAP.search)) {
            search.set({ typing: true, query: "" });
            status.set("");
          } else if (is(MAP.searchAgain)) {
            search.set({ typing: true, query: search().query });
            status.set("");
          } else if (is(MAP.clear)) search.set({ typing: false, query: "" });
          else if (is(MAP.next)) jump(1);
          else if (is(MAP.previous)) jump(-1);
          else if (is(MAP.reference)) insertReference();
          else if (is(MAP.export)) void exportMap();
          else if (is(MAP.reload)) void reload();
          else if (is(MAP.layout)) {
            if (mode() === "text") status.set("\u5E03\u5C40\u53EA\u4F5C\u7528\u4E8E\u56FE\u89C6\u56FE");
            else {
              pxScroll = void 0;
              panned.set(false);
              override.set(MAP_STYLES[(MAP_STYLES.indexOf(style()) + 1) % MAP_STYLES.length]);
              status.set("");
            }
          } else if (is(MAP.mode)) {
            if (!canDraw) status.set("\u7EC8\u7AEF\u4E0D\u652F\u6301\u56FE\u7247\u534F\u8BAE\uFF08tmux \u9700 allow-passthrough on\uFF09\uFF0C\u53EA\u80FD\u7528\u6587\u5B57\u89C6\u56FE");
            else {
              lastSvg = "";
              raster.set(void 0);
              panned.set(false);
              mode.set(mode() === "image" ? "text" : "image");
            }
          } else if (is(MAP.help)) helpTop.set(0);
          else if (is(MAP.back)) {
            if (reading()) reading.set(false);
            else if (search().query) {
              search.set({ typing: false, query: "" });
              status.set("");
            } else close();
          } else return false;
          return true;
        };
        const paint = paintWith(theme);
        const header = (width) => {
          const count = parents().size;
          const layoutLabel = mode() === "image" ? STYLE_NAMES[style()] : "\u6587\u5B57";
          const text2 = ` \u25C9 \u601D\u7EF4\u5BFC\u56FE \xB7 ${layoutLabel}  ${label}  \xB7  ${count} \u4E2A\u8282\u70B9${status() ? `  \xB7  ${status()}` : ""}`;
          return padTo(theme.style("strong", truncate2(text2, width)), width);
        };
        const footer = (width) => {
          const trail = [];
          for (let p = selected().node; p; p = parents().get(p.id)) {
            trail.unshift(p.kind === "root" && p.runs.length === 0 ? path4.basename(file) : displayText(p));
          }
          const s = search();
          const hints = helpTop() !== void 0 ? HELP_HINTS : reading() ? PANE_HINTS : MAP_HINTS;
          const letters = typed();
          const last = s.typing ? `/${s.query}\u258F  (enter \u8DF3\u8F6C \xB7 C-s/C-r \u4E0B/\u4E0A\u4E00\u4E2A \xB7 esc \u53D6\u6D88)` : letters !== void 0 ? `\u8DF3\u8F6C\u5230\uFF1A${letters}\u258F  (\u8F93\u5165\u8282\u70B9\u4E0A\u7684\u5B57\u6BCD \xB7 Backspace \u9000\u4E00\u4F4D \xB7 Esc \u53D6\u6D88)` : s.query ? `\u641C\u7D22\u201C${s.query}\u201D\uFF1A${matches().length} \u4E2A\u5339\u914D \xB7 ${hints}` : hints;
          return [
            padTo(theme.fg("accent", truncate2(` ${trail.join(" \u203A ")}`, width)), width),
            padTo(theme.fg("muted", truncate2(` ${last}`, width)), width)
          ];
        };
        const mapText = jsx("canvas", {
          paint: () => renderViewport(textLayout(), textView(), selectedIn(textLayout()).node.id, matchSet(), paint, openTags())
        });
        const mapImage = jsx("image", {
          blob: () => raster()?.blob,
          w: () => raster()?.w,
          h: () => raster()?.h,
          max: () => ({ w: `${areas().map.columns}ch`, h: `${areas().map.rows}lines` }),
          alt: "[\u601D\u7EF4\u5BFC\u56FE]"
        });
        const mapFill = jsx("canvas", {
          paint: () => {
            const { columns, rows } = areas().map;
            const { w = 1, h: h2 = 1 } = raster() ?? {};
            const drawn = Math.ceil(h2 * Math.min(1, columns * cell.w / w, rows * cell.h / h2) / cell.h);
            return new Array(Math.max(0, rows - drawn)).fill("");
          }
        });
        const paneView = jsx("canvas", {
          paint: () => {
            const { pane } = areas();
            if (!pane || pane.rows === 0) return [];
            const edge = pane.side ? theme.fg("border", "\u2502") : "";
            const width = pane.columns - (pane.side ? 1 : 0);
            const { node, line } = book()[place()];
            const rows = paneRows();
            const top = paneOffset();
            const left = rows.length - top - paneHeight();
            const where = ` \xB7 \u7B2C ${line + 1} \u884C \xB7 ${place() + 1}/${book().length}${left > 0 ? ` \xB7 \u8FD8\u6709 ${left} \u884C` : ""} `;
            const name = node.kind === "root" && node.runs.length === 0 ? path4.basename(file) : displayText(node);
            const title = truncate2(` ${truncate2(name, Math.max(1, width - visibleWidth2(where) - 1))}${where}`, width);
            const text2 = rows.length ? rows.slice(top, top + paneHeight()) : [theme.fg("muted", "\uFF08\u8FD9\u4E2A\u8282\u70B9\u6CA1\u6709\u81EA\u5DF1\u7684\u6B63\u6587\uFF09")];
            return Array.from(
              { length: pane.rows },
              (_2, i) => edge + (i === 0 ? theme.style("strong inverse", padTo(title, width)) : padTo(truncate2(` ${text2[i - 1] ?? ""}`, width), width))
            );
          }
        });
        const helpView = jsx("canvas", {
          paint: (width) => {
            const rows = helpRows(width);
            const top = Math.min(helpTop() ?? 0, Math.max(0, rows.length - helpHeight()));
            return Array.from({ length: helpHeight() }, (_2, i) => rows[top + i] ?? "");
          }
        });
        const showImage = computed(() => mode() === "image" && raster() !== void 0);
        const beside = computed(() => areas().pane?.side);
        const showHelp = computed(() => helpTop() !== void 0);
        const map = () => showImage() ? [mapImage, mapFill] : mapText;
        return jsx("col", {
          onKey,
          children: [
            jsx("canvas", { paint: (width) => [header(width)] }),
            () => {
              if (showHelp()) return helpView;
              if (!beside()) return [jsx("col", { children: map }), paneView];
              return jsx("row", { children: [jsx("col", { basis: () => areas().map.columns, children: map }), paneView] });
            },
            jsx("canvas", { paint: footer })
          ]
        });
      },
      { overlay: true, fullscreen: true }
    );
  } finally {
    closed = true;
    stopWatching?.();
    register?.(void 0);
  }
}

// src/index.ts
function piView(pi) {
  const configured = process.env.PI_VIEW_SHORTCUT?.trim().toLowerCase() || (process.platform === "win32" ? "ctrl+p" : "super+p");
  const plusKey = configured === "+" || configured.endsWith("++");
  const modifiers = (plusKey ? configured.slice(0, -2) : configured).split("+");
  const key = plusKey ? "+" : modifiers.pop();
  if (plusKey && configured === "+") modifiers.length = 0;
  const namedKeys = { pageup: "pageUp", pagedown: "pageDown" };
  const order = ["ctrl", "alt", "shift", "super"];
  const validKey = /^[\x21-\x7e]$/.test(key) || /^(escape|enter|tab|space|backspace|delete|insert|clear|home|end|pageup|pagedown|up|down|left|right|f(?:[1-9]|[12]\d|3[0-5]))$/.test(key);
  if (modifiers.some((modifier, index) => !order.includes(modifier) || modifiers.indexOf(modifier) !== index) || !validKey) {
    throw new Error(`Invalid PI_VIEW_SHORTCUT "${safeText(configured)}"; use a key such as ctrl+alt+p.`);
  }
  modifiers.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const shortcut = [...modifiers, namedKeys[key] ?? key].join("+");
  let cwd = process.cwd();
  let quickPending = false;
  let providerInstalled = false;
  let lifetime = 0;
  let detachShortcut;
  let closePreview;
  let closeQuick;
  let activeViewer;
  let closeMindmap;
  async function openMindmap(ctx, path5) {
    if (closeMindmap) return;
    try {
      await showMindmap(ctx, path5, (close) => {
        closeMindmap = close;
      });
    } catch (error) {
      ctx.ui.notify(safeText(error.message), "error");
    }
  }
  const completions = (args) => args.startsWith("--") ? ["--help", "--diagnostics"].filter((value) => value.startsWith(args)).map((value) => ({ value, label: value })) : completePath(args, cwd);
  const recordOpen = (path5) => {
    try {
      pi.appendEntry("pi-view-open", { path: path5 });
    } catch {
    }
  };
  async function showPreview(ctx, { path: path5, line }, initial) {
    if (closePreview && !closePreview()) {
      ctx.ui.notify("Exit the foreground program before opening another preview", "warning");
      return;
    }
    let viewer;
    let handle;
    let localClose;
    try {
      await ctx.ui.custom((tui, theme, _keys, done) => {
        let ended = false;
        localClose = (force = false) => {
          if (ended) return true;
          if (!force && viewer && !viewer.requestClose()) return false;
          ended = true;
          viewer?.dispose();
          if (closePreview === localClose) closePreview = void 0;
          handle?.close();
          done();
          return true;
        };
        viewer = new PreviewViewer(tui, theme, localClose, path5, {
          initial,
          line,
          cwd: ctx.cwd,
          onOpen: recordOpen,
          isFocused: () => handle?.isFocused() ?? true,
          onMindmap: (file) => void openMindmap(ctx, file),
          onInsert: ctx.ui.supportsEditor ? (text2) => ctx.ui.pasteToEditor(text2) : void 0
        });
        closePreview = localClose;
        activeViewer = viewer;
        return viewer;
      }, {
        overlay: true,
        fullscreen: true,
        onHandle: (received) => {
          handle = received;
        }
      });
    } finally {
      viewer?.dispose();
      if (closePreview === localClose) closePreview = void 0;
      if (activeViewer === viewer) activeViewer = void 0;
    }
  }
  async function showQuick(ctx) {
    if (quickPending || !ctx.hasUI) return;
    quickPending = true;
    const requested = lifetime;
    let quick;
    let handle;
    let picked;
    try {
      picked = await ctx.ui.custom((tui, theme, _keys, done) => {
        let ended = false;
        const finish = (target) => {
          if (ended) return;
          ended = true;
          quick?.dispose();
          closeQuick = void 0;
          handle?.close();
          done(target);
        };
        closeQuick = () => finish();
        quick = new QuickOpen(tui, theme, ctx.cwd, recentFiles(ctx.sessionManager.getBranch(), ctx.cwd), finish);
        return quick;
      }, {
        overlay: true,
        onHandle: (received) => {
          handle = received;
        }
      });
    } finally {
      quick?.dispose();
      closeQuick = void 0;
      quickPending = false;
    }
    if (picked && lifetime !== requested) picked = void 0;
    if (picked) await showPreview(ctx, picked);
  }
  function bindSessionUi(ctx) {
    lifetime++;
    cwd = ctx.cwd;
    closePreview?.(true);
    closeQuick?.();
    closeMindmap?.();
    if (!ctx.hasUI) return;
    detachShortcut = ctx.ui.onTerminalInput((data) => {
      if (activeViewer?.focused && activeViewer.handleShellInput(data)) return { consume: true };
      if (!matchesKey(data, shortcut)) return;
      if (activeViewer?.terminalBusy || (activeViewer || closeQuick || closeMindmap) && isViewChord(shortcut)) return;
      if (!isKeyRelease(data)) void showQuick(ctx).catch((error) => ctx.ui.notify(safeText(error.message), "error"));
      return { consume: true };
    });
    if (!providerInstalled && typeof ctx.ui.addAutocompleteProvider === "function") {
      providerInstalled = true;
      ctx.ui.addAutocompleteProvider((current) => ({
        async getSuggestions(lines, row, col, signal2, onPartial) {
          const match2 = /^\/(?:view|v) (.*)$/.exec((lines[row] ?? "").slice(0, col));
          if (match2) {
            const items = completions(match2[1]);
            return items?.length ? { items, prefix: match2[1] } : null;
          }
          return current.getSuggestions(lines, row, col, signal2, onPartial);
        },
        applyCompletion: current.applyCompletion.bind(current),
        getInlineHint: current.getInlineHint?.bind(current),
        trySyncSlashCompletion: current.trySyncSlashCompletion?.bind(current),
        trySyncModelMentionCompletion: current.trySyncModelMentionCompletion?.bind(current),
        trySyncInlineReplace: current.trySyncInlineReplace?.bind(current),
        async getForceFileSuggestions(lines, row, col, signal2) {
          const match2 = /^\/(?:view|v) (.*)$/.exec((lines[row] ?? "").slice(0, col));
          if (match2) {
            const items = completions(match2[1]);
            return items?.length ? { items, prefix: match2[1] } : null;
          }
          return current.getForceFileSuggestions?.(lines, row, col, signal2) ?? null;
        },
        shouldTriggerFileCompletion: current.shouldTriggerFileCompletion?.bind(current)
      }));
    }
  }
  pi.on("session_start", (_event, ctx) => {
    detachShortcut?.();
    bindSessionUi(ctx);
  });
  pi.on("session_switch", (event, ctx) => {
    if (event.reason !== "fork") bindSessionUi(ctx);
  });
  pi.on("session_shutdown", () => {
    lifetime++;
    detachShortcut?.();
    closeQuick?.();
    closeMindmap?.();
    closePreview?.(true);
    stopImageWorker();
  });
  pi.registerCommand("mindmap", {
    description: "\u4EE5\u601D\u7EF4\u5BFC\u56FE\u663E\u793A Markdown \u6587\u4EF6\uFF1A/mindmap <file.md>",
    getArgumentCompletions: (args) => completePath(args, cwd),
    handler: async (args, ctx) => {
      cwd = ctx.cwd;
      if (!ctx.hasUI) {
        ctx.ui.notify("/mindmap \u9700\u8981\u4EA4\u4E92\u5F0F\u7EC8\u7AEF\u754C\u9762", "warning");
        return;
      }
      const arg = args.trim() || (await ctx.ui.input("Markdown \u6587\u4EF6\u8DEF\u5F84", "notes.md"))?.trim() || "";
      if (arg) await openMindmap(ctx, resolvePath(arg, ctx.cwd));
    }
  });
  for (const name of ["view", "v"]) {
    pi.registerCommand(name, {
      description: "Preview a file or leave blank to trigger Quick Open",
      getArgumentCompletions: completions,
      handler: async (args, ctx) => {
        cwd = ctx.cwd;
        if (!ctx.hasUI) {
          ctx.ui.notify("/view needs an interactive terminal session", "warning");
          return;
        }
        try {
          const option = args.trim();
          if (!option) {
            await showQuick(ctx);
            return;
          }
          const initial = option === "--diagnostics" ? "diagnostics" : option === "--help" ? "help" : void 0;
          await showPreview(ctx, initial ? { path: ctx.cwd } : resolveTarget(args, ctx.cwd), initial);
        } catch (error) {
          ctx.ui.notify(safeText(error.message), "error");
        }
      }
    });
  }
}
export {
  piView as default
};
