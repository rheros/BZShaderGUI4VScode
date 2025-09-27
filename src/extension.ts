// @ts-check
'use strict';

import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

/**
 * 标签定义接口
 */
interface TagDefinition {
    name: string;
    description: string;
}

/**
 * 标签定义文件接口
 */
interface TagsDefinitionFile {
    version: string;
    tags: {
        group: TagDefinition[];
        data: TagDefinition[];
        drawer: TagDefinition[];
    };
}

/**
 * Shader 标签自动完成提供程序
 * 提供 Unity Shader 文件中自定义 property tag 的补全提示
 */
class ShaderTagCompletionProvider implements vscode.CompletionItemProvider {
    private tagDefinitions: vscode.CompletionItem[] = [];
    private unityBuiltInTags: vscode.CompletionItem[] = [];
    
    constructor(private context: vscode.ExtensionContext) {
        this.loadUnityBuiltInTags();
        this.loadTagDefinitions();
    }
    
    /**
     * 加载 Unity 内置标签
     */
    private loadUnityBuiltInTags(): void {
        try {
            // Unity 内置标签定义
            const unityTags = [
                { name: "NoScaleOffset", description: "隐藏纹理的Tiling和Offset属性" },
                { name: "Normal", description: "指示此纹理是法线贴图" },
                { name: "HDR", description: "指示此颜色属性应使用HDR颜色选择器" },
                { name: "Gamma", description: "指示此颜色属性应在gamma空间中编辑" },
                { name: "PerRendererData", description: "指示此属性来自每个渲染器的数据" },
                { name: "HideInInspector", description: "在Inspector中隐藏此属性" },
                { name: "MainTexture", description: "指示此纹理是主纹理" },
                { name: "MainColor", description: "指示此颜色是主颜色" },
                { name: "Toggle", description: "将浮点数属性显示为开关" },
                { name: "IntRange", description: "将浮点数属性限制为整数范围" },
                { name: "PowerSlider", description: "使用幂函数调整滑动条的灵敏度" },
                { name: "Header(text)", description: "在属性前添加标题" },
                { name: "Space(pixels)", description: "在属性前添加空间" },
                { name: "Enum(enum)", description: "将属性显示为枚举下拉列表" },
                { name: "KeywordEnum(name1,name2,...)", description: "将属性显示为关键字枚举" },
                { name: "SingleLine", description: "将多行文本属性显示为单行" },
                { name: "NonModifiableTextureData", description: "指示纹理数据不应被修改" }
            ];
            
            // 创建自动完成项
            unityTags.forEach(tag => {
                const item = new vscode.CompletionItem(tag.name, vscode.CompletionItemKind.Keyword);
                item.detail = `Unity内置标签: ${tag.name}`;
                item.documentation = new vscode.MarkdownString(tag.description);
                this.unityBuiltInTags.push(item);
            });
            
            console.log(`成功加载了 ${this.unityBuiltInTags.length} 个Unity内置标签`);
        } catch (error) {
            console.error('加载Unity内置标签失败:', error);
        }
    }
    
    /**
     * 从 TagsDefinition.json 文件中加载标签定义
     */
    private loadTagDefinitions(): void {
        try {
            // 获取 TagsDefinition.json 文件的路径
            const tagsDefinitionPath = path.join(this.context.extensionPath, 'TagsDefinition.json');
            
            // 读取文件内容
            const fileContent = fs.readFileSync(tagsDefinitionPath, 'utf8');
            
            // 解析 JSON 内容
            const tagsDefinition: TagsDefinitionFile = JSON.parse(fileContent);
            
            // 清空现有标签定义
            this.tagDefinitions = [];
            
            // 添加分组标签
            tagsDefinition.tags.group.forEach(tag => {
                const item = new vscode.CompletionItem(tag.name, vscode.CompletionItemKind.Keyword);
                item.detail = `BZ分组标签: ${tag.name}`;
                item.documentation = new vscode.MarkdownString(`[BZShaderGUI]

${tag.description}`);
                this.tagDefinitions.push(item);
            });

            // 添加数据标签
            tagsDefinition.tags.data.forEach(tag => {
                const item = new vscode.CompletionItem(tag.name, vscode.CompletionItemKind.Property);
                item.detail = `BZ数据标签: ${tag.name}`;
                item.documentation = new vscode.MarkdownString(`[BZShaderGUI]

${tag.description}`);
                this.tagDefinitions.push(item);
            });

            // 添加绘制器标签
            tagsDefinition.tags.drawer.forEach(tag => {
                const item = new vscode.CompletionItem(tag.name, vscode.CompletionItemKind.Function);
                item.detail = `BZ绘制器标签: ${tag.name}`;
                item.documentation = new vscode.MarkdownString(`[BZShaderGUI]

${tag.description}`);
                this.tagDefinitions.push(item);
            });
            
            console.log(`成功加载了 ${this.tagDefinitions.length} 个标签定义`);
        } catch (error) {
            console.error('加载标签定义失败:', error);
            vscode.window.showErrorMessage('加载 Shader 标签定义失败，请检查 TagsDefinition.json 文件是否存在且格式正确。');
        }
    }

    /**
     * 提供自动完成项
     * @param document 当前文档
     * @param position 光标位置
     * @returns 自动完成项列表
     */
    public provideCompletionItems(
        document: vscode.TextDocument, 
        position: vscode.Position
    ): vscode.ProviderResult<vscode.CompletionItem[]> {
        try {
            const lineText = document.lineAt(position).text;
            const linePrefix = lineText.substring(0, position.character);
            
            const inProperties = this.isInPropertiesBlock(document, position);
            const atTagPosition = this.isInPropertyTagsPosition(linePrefix);
            
            if (inProperties && atTagPosition) {
                // 合并 Unity 内置标签和自定义标签
                return [...this.unityBuiltInTags, ...this.tagDefinitions];
            }
            
            return undefined;
        } catch (error) {
            console.error('提供自动完成项时出错:', error);
            return undefined;
        }
    }

    /**
     * 检查光标是否在 Properties 块内
     * @param document 当前文档
     * @param position 光标位置
     * @returns 是否在 Properties 块内
     */
    private isInPropertiesBlock(document: vscode.TextDocument, position: vscode.Position): boolean {
        try {
            // 获取当前行和前后几行内容
            const range = new vscode.Range(
                Math.max(0, position.line - 10), 0,
                Math.min(document.lineCount, position.line + 10), 0
            );
            const textAround = document.getText(range);
            
            // 检查是否在 Properties { } 块内
            const propertiesStart = textAround.indexOf('Properties');
            if (propertiesStart === -1) return false;
            
            const blockStart = textAround.indexOf('{', propertiesStart);
            if (blockStart === -1) return false;
            
            const blockEnd = textAround.indexOf('}', blockStart);
            if (blockEnd === -1) return false;
            
            const cursorPos = document.offsetAt(position) - document.offsetAt(new vscode.Position(range.start.line, 0));
            
            return cursorPos > blockStart && cursorPos < blockEnd;
        } catch (error) {
            console.error('检查是否在 Properties 块内时出错:', error);
            return false;
        }
    }

    /**
     * 检查光标是否在属性标签位置
     * @param linePrefix 当前行前缀
     * @returns 是否在属性标签位置
     */
    private isInPropertyTagsPosition(linePrefix: string): boolean {
        try {
            // 检查是否在方括号内
            const lastOpenBracket = linePrefix.lastIndexOf('[');
            const lastCloseBracket = linePrefix.lastIndexOf(']');
            return lastOpenBracket !== -1 && (lastCloseBracket === -1 || lastOpenBracket > lastCloseBracket);
        } catch (error) {
            console.error('检查是否在属性标签位置时出错:', error);
            return false;
        }
    }
}

/**
 * 激活扩展
 * @param context 扩展上下文
 */
export function activate(context: vscode.ExtensionContext) {
    console.log('Shader Tag Completion 扩展已激活');
    
    try {
        // 注册自动完成提供程序
        const provider = vscode.languages.registerCompletionItemProvider(
            'shaderlab',
            new ShaderTagCompletionProvider(context),
            '['
        );
        
        context.subscriptions.push(provider);
        
        // 注册命令：重新加载标签定义
        const reloadCommand = vscode.commands.registerCommand('unity-shader-property-tags.reloadTags', () => {
            try {
                const provider = new ShaderTagCompletionProvider(context);
                vscode.window.showInformationMessage('Shader 标签定义已重新加载');
            } catch (error) {
                console.error('重新加载标签定义失败:', error);
                vscode.window.showErrorMessage('重新加载 Shader 标签定义失败');
            }
        });
        
        context.subscriptions.push(reloadCommand);
    } catch (error) {
        console.error('激活扩展失败:', error);
        vscode.window.showErrorMessage('激活 Shader Tag Completion 扩展失败');
    }
}

/**
 * 停用扩展
 */
export function deactivate() {
    console.log('Shader Tag Completion 扩展已停用');
}