# BZShaderGUI 扩展开发规范

## 项目目录结构

```
bzshaderguiforvscode/
├── src/                    # 源代码目录
│   └── extension.ts        # 主扩展文件
├── out/                    # 编译输出目录
├── dist/                   # 打包发布目录（存放所有发布包）
│   └── BZShaderGUI-*.vsix # 打包文件（必须移动到此目录）
├── test/                   # 测试文件目录
│   └── test.shader        # 测试用例
├── docs/                   # 文档目录
│   └── DEVELOPMENT_GUIDE.md
├── package.json           # 项目配置
├── tsconfig.json         # TypeScript配置
├── TagsDefinition.json   # 标签定义文件
└── README.md             # 项目说明
```

## 开发环境配置

### 必备工具
```bash
# 安装Node.js (v16+)
# 安装VSCode

# 全局安装开发工具
npm install -g typescript @vscode/vsce
```

### 项目初始化
```bash
# 安装项目依赖
npm install
```

## 开发流程规范

### 1. 代码开发
- 所有源代码放在 `src/` 目录
- 使用TypeScript编写，遵循严格模式
- 保持代码风格一致

### 2. 编译构建
```bash
# 开发时监听模式
npm run watch

# 生产构建
npm run compile
```

### 3. 本地测试
```bash
# 打包扩展
vsce package

# 将打包结果移动到dist目录
mv BZShaderGUI-*.vsix dist/

# 安装到本地VSCode
code --install-extension dist/BZShaderGUI-*.vsix --force
```

### 4. 测试验证清单
- [ ] Properties区块内`[`触发补全
- [ ] 其他区块不触发补全
- [ ] 命令面板功能正常
- [ ] 标签定义加载正确

## 版本管理规范

**重要原则**：保持发布的版本号和项目内的各版本号信息完全一致

### 版本更新流程

1. **更新所有版本信息**：
   - 修改`package.json`中的`version`字段
   - 更新`README.md`中的发布说明
   - 确保所有文档中的版本号一致

2. **提交版本更新**：
   ```bash
   git add .
   git commit -m "更新版本号到x.x.x"
   ```

3. **创建发布版本**：
   ```bash
   vsce package
   ```

4. **发布到市场**：
   ```bash
   vsce publish
   ```

### 版本号命名规则

- **主版本号**：重大功能更新或架构变更
- **次版本号**：新功能添加或重要改进
- **修订版本号**：Bug修复和小幅优化

## 打包发布流程

### 1. 版本管理
```bash
# 更新package.json中的版本号
# 提交代码并打标签
git tag v0.2.0
git push origin v0.2.0
```

### 2. 打包发布
```bash
# 构建生产版本
npm run compile

# 创建发布包
vsce package

# 将打包结果移动到dist目录（规范存放）
mv BZShaderGUI-*.vsix dist/

# 发布到市场
vsce publish
```

### 3. 发布检查清单
- [ ] 版本号已更新
- [ ] 所有测试通过
- [ ] README文档已更新
- [ ] CHANGELOG已记录
- [ ] 打包文件已正确存放在dist目录

## 代码规范

### TypeScript规范
- 使用严格模式
- 接口定义清晰
- 错误处理完善
- 日志输出规范

### VSCode扩展规范
- 激活事件合理配置
- 命令注册唯一性检查
- 资源释放完善

## 维护指南

### 依赖管理
```bash
# 检查过时依赖
npm outdated

# 更新依赖
npm update

# 安全审计
npm audit
```

### 问题排查
1. 查看VSCode开发者工具控制台
2. 检查扩展输出日志
3. 验证激活事件配置

## 贡献指南

1. Fork项目
2. 创建功能分支
3. 编写测试用例
4. 提交Pull Request

## 联系方式
- **GitHub仓库**: https://github.com/BZTATech/BZShaderGUI4VScode
- **官方网站**: http://www.bzta.top/
- **Unity Asset Store**: https://assetstore.unity.com/packages/tools/gui/bzshadergui-279195
- **问题反馈**: GitHub Issues

## 发布版本调试经验

### 发布版本无法自动提示的问题修复

**问题现象**：本地打包的扩展可以正常自动提示，但发布到商城的版本无法自动提示。

**根本原因分析**：
1. **文件路径解析差异**：发布版本和开发版本的文件路径结构不同
   - 开发环境：使用 `__dirname` 和相对路径
   - 发布环境：应使用 `context.extensionPath` 获取扩展安装路径

2. **激活事件限制**：`onLanguage:shaderlab` 可能不准确或无法正确激活
3. **文件匹配模式**：发布版本的文件关联可能与开发环境不同

**解决方案**：
1. **文件路径解析优化**：
   ```typescript
   // 优先使用扩展路径（适用于发布版本）
   const tagsDefinitionPath = path.join(this.context.extensionPath, 'TagsDefinition.json');
   
   // 备用开发环境路径
   const devPath = path.join(__dirname, '..', 'TagsDefinition.json');
   ```

2. **激活事件配置**：
   - 使用 `"*"` 激活事件确保扩展激活（注意性能影响）
   - 或者使用更精确的激活条件

3. **文件匹配模式优化**：
   ```typescript
   // 使用更宽松的匹配条件
   const provider = vscode.languages.registerCompletionItemProvider(
       { scheme: 'file', pattern: '**/*.shader' },
       completionProvider,
       '['
   );
   ```

4. **确保资源文件包含**：
   - 修改 `.vscodeignore` 文件，确保关键资源文件不被忽略
   - 添加 `!TagsDefinition.json` 确保文件包含在发布包中

**关键检查点**：
- ✅ 发布包中是否包含所有必要的资源文件
- ✅ 文件路径解析是否适用于发布环境
- ✅ 激活事件是否能正确触发
- ✅ 自动完成提供程序是否能正确注册

### 调试建议

1. **本地测试**：使用 `npx vsce package` 打包后手动安装测试
2. **文件检查**：解压 `.vsix` 文件检查文件结构是否正确
3. **日志调试**：在扩展中添加详细的日志输出，帮助诊断问题
4. **环境差异**：特别注意开发环境和发布环境的路径差异