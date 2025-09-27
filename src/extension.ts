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
    
    constructor(private context: vscode.ExtensionContext) {
        this.loadTagDefinitions();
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
                item.detail = `分组标签: ${tag.name}`;
                item.documentation = new vscode.MarkdownString(tag.description);
                this.tagDefinitions.push(item);
            });

            // 添加数据标签
            tagsDefinition.tags.data.forEach(tag => {
                const item = new vscode.CompletionItem(tag.name, vscode.CompletionItemKind.Property);
                item.detail = `数据标签: ${tag.name}`;
                item.documentation = new vscode.MarkdownString(tag.description);
                this.tagDefinitions.push(item);
            });

            // 添加绘制器标签
            tagsDefinition.tags.drawer.forEach(tag => {
                const item = new vscode.CompletionItem(tag.name, vscode.CompletionItemKind.Function);
                item.detail = `绘制器标签: ${tag.name}`;
                item.documentation = new vscode.MarkdownString(tag.description);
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
                return this.tagDefinitions;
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