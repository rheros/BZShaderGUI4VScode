# BZShaderGUI 扩展开发规范

## 项目目录结构

```
bzshaderguiforvscode/
├── src/                    # 源代码目录
│   └── extension.ts        # 主扩展文件
├── out/                    # 编译输出目录
├── dist/                   # 打包发布目录
│   └── BZShaderGUI-*.vsix # 打包文件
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

# 发布到市场
vsce publish
```

### 3. 发布检查清单
- [ ] 版本号已更新
- [ ] 所有测试通过
- [ ] README文档已更新
- [ ] CHANGELOG已记录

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
- 项目仓库: https://github.com/BZShaderGUI/bzshaderguiforvscode
- 问题反馈: GitHub Issues