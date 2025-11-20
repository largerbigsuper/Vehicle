import React, { useState, useEffect } from 'react';
import { Editor, Toolbar } from '@wangeditor/editor-for-react';
import { IDomEditor, IEditorConfig, IToolbarConfig } from '@wangeditor/editor';
import { getErrorMessage, handleApiError } from '../utils/errorHandler';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange, placeholder }) => {
  const [editor, setEditor] = useState<IDomEditor | null>(null);

  // 编辑器配置
  const editorConfig: Partial<IEditorConfig> = {
    placeholder: placeholder || '请输入内容...',
    // 使用HTML模式，便于存储和显示
    mode: 'default', // 'default' 输出HTML，'simple' 输出纯文本
    MENU_CONF: {
      uploadImage: {
        async customUpload(file: File, insertFn: Function) {
          try {
            // 文件验证
            if (!file.type.startsWith('image/')) {
              alert('请选择图片文件');
              return;
            }
            
            if (file.size > 10 * 1024 * 1024) {
              alert('图片大小不能超过10MB');
              return;
            }

            // 上传图片
            const token = localStorage.getItem('access_token');
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('http://localhost:8000/api/v1/oss/upload', {
              method: 'POST',
              headers: {
                ...(token && { 'Authorization': `Bearer ${token}` })
              },
              body: formData
            });

            if (response.ok) {
              const result = await response.json();
              const imageUrl = `http://localhost:8000${result.data.url}`;
              const altText = result.data.original_name || '插入的图片';
              
              // 插入图片
              insertFn(imageUrl, altText, imageUrl);
            } else {
              await handleApiError(response);
            }
          } catch (error: any) {
            console.error('上传错误:', error);
            alert(getErrorMessage(error));
          }
        }
      }
    }
  };

  // 工具栏配置
  const toolbarConfig: Partial<IToolbarConfig> = {
    toolbarKeys: [
      'headerSelect',
      'blockquote',
      '|',
      'bold',
      'italic',
      'underline',
      'through',
      'code',
      'sup',
      'sub',
      'clearStyle',
      '|',
      'color',
      'bgColor',
      '|',
      'fontSize',
      'fontFamily',
      'lineHeight',
      '|',
      'bulletedList',
      'numberedList',
      'todo',
      '|',
      'justifyLeft',
      'justifyRight',
      'justifyCenter',
      'justifyJustify',
      '|',
      'insertLink',
      'uploadImage',
      'insertTable',
      'codeBlock',
      'divider',
      '|',
      'undo',
      'redo',
      '|',
      'fullScreen'
    ]
  };

  // 编辑器创建后的回调
  useEffect(() => {
    return () => {
      if (editor == null) return;
      editor.destroy();
      setEditor(null);
    };
  }, [editor]);

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      <Toolbar
        editor={editor}
        defaultConfig={toolbarConfig}
        mode="default"
        className="border-b border-gray-300"
      />
      <Editor
        defaultConfig={editorConfig}
        value={value}
        onCreated={setEditor}
        onChange={(editor) => {
          const html = editor.getHtml();
          onChange(html);
        }}
        mode="default"
        style={{ height: '300px', overflowY: 'hidden' }}
      />
    </div>
  );
};

export default RichTextEditor;