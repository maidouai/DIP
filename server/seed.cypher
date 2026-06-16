MERGE (audit1:AuditItem {id: 'I001'})
SET audit1.name = '可吸收医用膜 (止血防粘连)',
    audit1.aiCoef = 0.12,
    audit1.formula = '(35% × 0.1) + (0% × 0.4) + (15% × 0.3) + (10% × 0.2) ≈ 0.12',
    audit1.historyDoc = '过去12个月大宽表统计，胆石病种实际使用率 35%。(权重10%)',
    audit1.guidelineDoc = '《国家卫健委胆囊切除术临床路径(2022版)》及《亚洲肝胆外科专家共识(2024)》：常规 LC 手术不推荐使用防粘连耗材。(权重40%)',
    audit1.personaDoc = '本院重度感染或复杂粘连患者占比仅为 15%。(权重30%)',
    audit1.financeDoc = '当前病种均费超 DIP 定额 1464 元，需压缩非必要高值耗材。(权重20%)';

MERGE (rule1:Rule {code: 'HB-LC-MATERIAL-001'})
SET rule1.title = '胆囊结石病例限制使用防粘连耗材';

MERGE (doc1:Document {id: 'DOC-GUIDE-2024-001'})
SET doc1.title = '《亚洲肝胆外科专家共识(2024)》第4章节';

MERGE (entity1:Entity {name: '胆囊结石'})
MERGE (entity2:Entity {name: '防粘连耗材'});

MERGE (audit1)-[:HAS_RULE]->(rule1)
MERGE (audit1)-[:SUPPORTED_BY]->(doc1)
MERGE (audit1)-[:RELATES_TO]->(entity1)
MERGE (audit1)-[:RELATES_TO]->(entity2);

MERGE (audit2:AuditItem {id: 'I002'})
SET audit2.name = '拉氧头孢钠',
    audit2.aiCoef = 0.05,
    audit2.formula = '触发【特殊使用级抗菌药物】一票否决降权机制。目标系数 0.05。',
    audit2.historyDoc = '历史预防性使用率 42%，属超常滥用行为。(权重10%)',
    audit2.guidelineDoc = '《抗菌药物临床应用指导原则(2023版)》：拉氧头孢属特殊使用级，禁止作为常规预防用药。(权重40%)',
    audit2.personaDoc = '本月患者病原学送检率不足 30%，缺乏明确 MDRO 感染证据。(权重30%)',
    audit2.financeDoc = '该药导致整体药费占比攀升至 38%，触碰合理用药红线。(权重20%)';

MERGE (rule2:Rule {code: 'ABX-PROPHYLAXIS-002'})
SET rule2.title = '预防性用药禁用拉氧头孢';

MERGE (doc2:Document {id: 'DOC-ABX-2023-002'})
SET doc2.title = '《抗菌药物临床应用指导原则(2023版)》特殊使用级目录';

MERGE (entity3:Entity {name: '预防用药'})
MERGE (entity4:Entity {name: '拉氧头孢钠'});

MERGE (audit2)-[:HAS_RULE]->(rule2)
MERGE (audit2)-[:SUPPORTED_BY]->(doc2)
MERGE (audit2)-[:RELATES_TO]->(entity3)
MERGE (audit2)-[:RELATES_TO]->(entity4);
