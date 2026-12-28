import skillsManifest from './features/agent-skills/skills-manifest.json';
import webmcpTools from './features/webmcp/webmcp-tools.json';

// 清单 20-5 / 20-6 形态示意件：JSON 可解析 + 字段在位（字段级官方口径差异以回执申报为准）
describe('清单文件 JSON 可解析与字段在位', () => {
  it('Agent Skills 清单 20-5：name/description/when_to_use/inputs 四字段在位', () => {
    expect(skillsManifest.name).toBe('contract-summary');
    expect(typeof skillsManifest.description).toBe('string');
    expect(typeof skillsManifest.when_to_use).toBe('string');
    expect(skillsManifest.inputs.contract_id).toBe('string');
  });

  it('WebMCP 清单 20-6：tools 数组元素含 name/description', () => {
    expect(Array.isArray(webmcpTools.tools)).toBe(true);
    expect(webmcpTools.tools[0].name).toBe('get_contract');
    expect(typeof webmcpTools.tools[0].description).toBe('string');
  });
});
