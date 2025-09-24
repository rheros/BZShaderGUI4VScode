# Unity Shader Property Tags

这个 VSCode 扩展为 Unity Shader 文件中的自定义 property tag 提供补全提示功能。

## 功能

- 在 Unity Shader 文件的 Properties 块中，为自定义 property tag 提供智能补全
- 包含详细的标签说明和文档
- 支持所有常见的 Unity Shader 文件格式

## 使用方法

1. 在 Unity Shader 文件中，当你在 Properties 块内的方括号中输入时，将会显示自定义 property tag 的补全列表
2. 选择所需的标签，按 Enter 键插入

例如：

```shaderlab
Shader "Custom/MyShader"
{
    Properties
    {
        _MainTex ("Texture", 2D) [BZ_  // 此处会显示补全列表
    }
    // ...
}
```

## 支持的自定义标签

扩展当前支持以下自定义 property tag：

- `BZ_MainTex`: 主纹理标签
- `BZ_NormalMap`: 法线贴图标签
- `BZ_Emission`: 自发光标签
- `BZ_Color`: 颜色标签
- `BZ_Range`: 范围标签
- `BZ_Float`: 浮点数标签
- `BZ_Vector`: 向量标签
- `BZ_HDR`: HDR颜色标签
- `BZ_NoScaleOffset`: 无缩放偏移标签
- `BZ_PerRendererData`: 每渲染器数据标签

## 自定义标签

如果你需要添加更多自定义标签，可以修改扩展源代码中的 `customPropertyTags` 数组。

## 要求

- VSCode 1.60.0 或更高版本

## 已知问题

- 暂无已知问题

## 发布说明

### 0.1.0

- 初始版本
- 支持基本的自定义 property tag 补全功能