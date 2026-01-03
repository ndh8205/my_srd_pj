#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
GAIMSat-1 SRD Utility 빌드 스크립트
실행: python build.py
결과: dist/GAIMSat1_Unified.html
"""

import os

# 소스 파일 순서 (의존성 순)
JS_FILES = [
    'data.js',
    'layout2d.js',
    'view3d.js',
    'interaction.js',
    'modal.js',
    'excel.js',
    'excel_addon.js',
    'collab.js',    # 실시간 협업 모듈 추가
    'main.js'
]

def build():
    src_dir = os.path.join(os.path.dirname(__file__), 'src')
    dist_dir = os.path.join(os.path.dirname(__file__), 'dist')
    
    # dist 폴더 생성
    os.makedirs(dist_dir, exist_ok=True)
    
    # JS 파일들 결합
    js_parts = []
    for fname in JS_FILES:
        fpath = os.path.join(src_dir, fname)
        with open(fpath, 'r', encoding='utf-8') as f:
            content = f.read()
            js_parts.append(f'// ===== {fname} =====')
            js_parts.append(content)
    
    combined_js = '\n'.join(js_parts)
    
    # template.html 읽기
    template_path = os.path.join(src_dir, 'template.html')
    with open(template_path, 'r', encoding='utf-8') as f:
        html = f.read()
    
    # JS 삽입
    output = html.replace('/* __JS__ */', combined_js)
    
    # 결과 저장
    output_path = os.path.join(dist_dir, 'GAIMSat1_Unified.html')
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(output)
    
    # 통계
    total_lines = output.count('\n') + 1
    print(f'✓ 빌드 완료: {output_path}')
    print(f'  - 총 {total_lines:,}줄')
    print(f'  - JS 파일 {len(JS_FILES)}개 결합')

if __name__ == '__main__':
    build()
