// @ts-check
'use strict';

import * as vscode from 'vscode';

class ShaderTagCompletionProvider implements vscode.CompletionItemProvider {
    private tagDefinitions: vscode.CompletionItem[];
    
    constructor() {
        this.tagDefinitions = this.loadTagDefinitions();
        console.log(`Loaded ${this.tagDefinitions.length} tag definitions`);
    }
    
    private loadTagDefinitions(): vscode.CompletionItem[] {
        const tagsDefinition = {
            version: "1.0",
            tags: {
                group: [
                    { name: "BG(groupName)", description: "简单的分组" },
                    { name: "HG(groupName)", description: "水平排列的分组" },
                    { name: "TG(groupName)", description: "开关显隐分组" },
                    { name: "FD(groupName)", description: "卷展分组" },
                    { name: "SIF(propertyName)", description: "条件显示标签" },
                    { name: "HIF(propertyName)", description: "条件隐藏标签" }
                ],
                data: [
                    { name: "TT(value)", description: "目标值标签" },
                    { name: "Order(orderValue)", description: "排序标签" },
                    { name: "Space(spaceValue)", description: "间隔标签" },
                    { name: "HideLabel", description: "隐藏标签" },
                    { name: "TTO(textureName)", description: "纹理平铺偏移标签" },
                    { name: "TAC(colorName)", description: "纹理与颜色组合标签" },
                    { name: "MT", description: "小纹理标签" },
                    { name: "URL(url)", description: "URL链接标签" },
                    { name: "MB(messageType)", description: "消息框标签" },
                    { name: "R", description: "重置按钮标签" }
                ],
                drawer: [
                    { name: "Dir2D", description: "2D方向绘制器" },
                    { name: "MMS(min,max)", description: "范围滑动条绘制器" },
                    { name: "ST", description: "平铺与偏移绘制器" },
                    { name: "V1(name)", description: "向量单分量绘制器" },
                    { name: "V2(name1,name2)", description: "向量双分量绘制器" },
                    { name: "V3(name1,name2,name3)", description: "向量三分量绘制器" },
                    { name: "V4S(name1,name2,name3,name4)", description: "向量分量绘制器" }
                ]
            }
        };

        const tagDefinitions: vscode.CompletionItem[] = [];
        
        // 添加分组标签
        tagsDefinition.tags.group.forEach(tag => {
            const item = new vscode.CompletionItem(tag.name, vscode.CompletionItemKind.Keyword);
            item.detail = `分组标签: ${tag.name}`;
            item.documentation = tag.description;
            tagDefinitions.push(item);
        });

        // 添加数据标签
        tagsDefinition.tags.data.forEach(tag => {
            const item = new vscode.CompletionItem(tag.name, vscode.CompletionItemKind.Property);
            item.detail = `数据标签: ${tag.name}`;
            item.documentation = tag.description;
            tagDefinitions.push(item);
        });

        // 添加绘制器标签
        tagsDefinition.tags.drawer.forEach(tag => {
            const item = new vscode.CompletionItem(tag.name, vscode.CompletionItemKind.Function);
            item.detail = `绘制器标签: ${tag.name}`;
            item.documentation = tag.description;
            tagDefinitions.push(item);
        });

        return tagDefinitions;
    }

    public provideCompletionItems(
        document: vscode.TextDocument, 
        position: vscode.Position
    ): vscode.ProviderResult<vscode.CompletionItem[]> {
        const lineText = document.lineAt(position).text;
        const linePrefix = lineText.substring(0, position.character);
        
        console.log(`Checking completion at line ${position.line}: ${lineText}`);
        
        const inProperties = this.isInPropertiesBlock(document, position);
        const atTagPosition = this.isInPropertyTagsPosition(linePrefix);
        
        console.log(`inProperties: ${inProperties}, atTagPosition: ${atTagPosition}`);
        
        if (inProperties && atTagPosition) {
            console.log('Returning tag completions');
            return this.tagDefinitions;
        }
        
        console.log('Not returning completions');
        return undefined;
    }

    private isInPropertiesBlock(document: vscode.TextDocument, position: vscode.Position): boolean {
        // 获取当前行和前后几行内容
        const range = new vscode.Range(
            Math.max(0, position.line - 5), 0,
            Math.min(document.lineCount, position.line + 5), 0
        );
        const textAround = document.getText(range);
        
        // 检查是否在 Properties { } 块内
        const propertiesStart = textAround.indexOf('Properties');
        if (propertiesStart === -1) return false;
        
        const blockStart = textAround.indexOf('{', propertiesStart);
        const blockEnd = textAround.indexOf('}', blockStart);
        
        const cursorPos = document.offsetAt(position) - document.offsetAt(new vscode.Position(range.start.line, 0));
        
        return cursorPos > blockStart && cursorPos < blockEnd;
    }

    private isInPropertyTagsPosition(linePrefix: string): boolean {
        // 检查是否在方括号内
        const lastOpenBracket = linePrefix.lastIndexOf('[');
        const lastCloseBracket = linePrefix.lastIndexOf(']');
        return lastOpenBracket !== -1 && (lastCloseBracket === -1 || lastOpenBracket > lastCloseBracket);
    }
}

export function activate(context: vscode.ExtensionContext) {
    console.log('Shader Tag Completion extension activated');
    
    const provider = vscode.languages.registerCompletionItemProvider(
        'shaderlab',
        new ShaderTagCompletionProvider(),
        '['
    );
    
    context.subscriptions.push(provider);
}

export function deactivate() {
    console.log('Shader Tag Completion extension deactivated');
}