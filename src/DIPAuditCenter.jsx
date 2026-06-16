import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bell,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  ExternalLink,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Microscope,
  SendHorizontal,
  Search,
  SlidersHorizontal,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { fetchGraphAuditItems, fetchGraphHealth } from './api/graph';

const auditItems = [
  {
    id: 'I001',
    category: '耗材',
    name: '可吸收医用膜 (止血防粘连)',
    historyRate: '35%',
    currentCoef: 0.28,
    aiCoef: 0.12,
    isAlert: true,
    status: 'pending',
    aiReasoning: {
      formula: '(35% × 0.1) + (0% × 0.4) + (15% × 0.3) + (10% × 0.2) ≈ 0.12',
      historyDoc: '过去12个月大宽表统计，胆石病种实际使用率 35%。(权重10%)',
      guidelineDoc: '《国家卫健委胆囊切除术临床路径(2022版)》及《亚洲肝胆外科专家共识(2024)》：明确指出常规LC手术不推荐使用防粘连耗材，仅在重度腹腔感染或既往多次开腹手术史时酌情使用。(权重40%)',
      personaDoc: '本院该病种收治画像中，伴有“腹腔重度感染”或“复杂粘连”特征的重症患者占比仅为 15%。(权重30%)',
      financeDoc: '当前病种均费21455元，超出DIP定额1464元，需严格控制非必要高值耗材以平衡成本。(权重20%)',
      links: [
        { title: '图谱节点关联: (胆囊结石)-[限制使用]->(防粘连耗材)', type: 'kg' },
        { title: '知识库文献: 《亚洲肝胆外科专家共识(2024)》 第4章节', type: 'doc' },
        { title: '画像分析: 胆石症重症并发症人群分布报表', type: 'chart' },
      ],
    },
    orders: [
      { name: '可吸收防粘连膜 (10cm*10cm)', unit: '片', price: 890, users: 49, count: 52 },
      { name: '医用几丁糖(腹腔用)', unit: '支', price: 790, users: 15, count: 15 },
    ],
  },
  {
    id: 'I002',
    category: '药品',
    name: '拉氧头孢钠',
    historyRate: '42%',
    currentCoef: 0.4,
    aiCoef: 0.05,
    isAlert: true,
    status: 'pending',
    aiReasoning: {
      formula: '触发【特殊使用级抗菌药物】一票否决降权机制。目标系数 0.05。',
      historyDoc: '历史预防性使用率 42%，属超常滥用行为。(权重10%)',
      guidelineDoc: '《抗菌药物临床应用指导原则(2023版)》：拉氧头孢属特殊使用级，禁止作为常规预防用药。(权重40%)',
      personaDoc: '本月患者病原学送检率不足30%，缺乏明确的多重耐药菌(MDRO)感染证据支撑。(权重30%)',
      financeDoc: '该药导致整体药费占比攀升至38%，触碰国考“合理用药”红线。(权重20%)',
      links: [
        { title: '抗菌药物分级目录: 特殊使用级抗菌药物名单', type: 'doc' },
        { title: '图谱规则: (预防用药)-[禁忌]->(拉氧头孢)', type: 'kg' },
      ],
    },
    orders: [
      { name: '注射用拉氧头孢钠 1.0g', unit: '支', price: 120, users: 50, count: 150 },
      { name: '注射用拉氧头孢钠 0.5g', unit: '支', price: 75, users: 10, count: 20 },
    ],
  },
  { id: 'I003', category: '检验', name: '血清碱性磷酸酶', historyRate: '95%', currentCoef: 1.0, aiCoef: 1.0, isAlert: false, status: 'pending' },
  { id: 'I004', category: '检验', name: 'D二聚体测定', historyRate: '88%', currentCoef: 0.9, aiCoef: 0.9, isAlert: false, status: 'pending' },
  { id: 'I005', category: '耗材', name: '一次性腔镜穿刺器', historyRate: '98%', currentCoef: 1.0, aiCoef: 1.0, isAlert: false, status: 'pending' },
];

const mockPatients = [
  {
    visitId: 'ZY2026051001',
    name: '张*三',
    doctor: 'G教授',
    los: 5,
    cost: 24500,
    date: '2026-05-10',
    details: {
      mainOrder: '腹腔镜下胆囊切除术 (LC)',
      subOrders: ['静脉输液', '血常规', '心电图', '可吸收防粘连膜*1'],
      labReports: ['白细胞计数 8.5 x10^9/L (正常)', '中性粒细胞比例 65% (正常)'],
      imagingReports: ['【腹部超声】胆囊大小正常，壁不厚，内见多个强回声光团，最大直径1.5cm。未见明显周边渗出。'],
      complications: '无明显并发症记录。',
    },
  },
  {
    visitId: 'ZY2026051105',
    name: '李*四',
    doctor: 'G教授',
    los: 4,
    cost: 23100,
    date: '2026-05-11',
    details: {
      mainOrder: '腹腔镜下胆囊切除术 (LC)',
      subOrders: ['肝功能检查', '医用几丁糖*1', '注射用拉氧头孢钠*3'],
      labReports: ['ALT 45 U/L (轻度偏高)', 'AST 52 U/L (轻度偏高)'],
      imagingReports: ['【腹部CT】胆囊饱满，胆囊壁毛糙增厚，局部可见斑片状高密度影，考虑慢性胆囊炎急性发作。'],
      complications: '术中见网膜与胆囊底轻度粘连，钝性分离。',
    },
  },
  {
    visitId: 'ZY2026051208',
    name: '王*五',
    doctor: 'A教授',
    los: 6,
    cost: 26800,
    date: '2026-05-12',
    details: {
      mainOrder: '腹腔镜下胆囊切除术 (LC) + 胆总管探查',
      subOrders: ['注射用拉氧头孢钠*6', '腹腔引流管*1'],
      labReports: ['总胆红素 85 μmol/L (异常偏高)', '直接胆红素 50 μmol/L (异常偏高)'],
      imagingReports: ['【MRCP】胆囊多发结石，胆总管上段扩张，内见0.8cm充盈缺损，考虑继发性胆总管结石。'],
      complications: '伴发梗阻性黄疸，局部重度炎症渗出。',
    },
  },
];

const buildCostBreakdown = ({ avgCost, avgMaterialCost, avgMedicineCost, avgExamCost }) => {
  const breakdown = {
    westernMedicine: avgMedicineCost,
    lab: Math.round(avgExamCost * 0.52),
    imaging: Math.round(avgExamCost * 0.34),
    treatment: Math.round(avgCost * 0.05),
    surgery: Math.round(avgCost * 0.21),
    material: avgMaterialCost,
    bed: Math.round(avgCost * 0.07),
    nursing: Math.round(avgCost * 0.05),
    consultation: Math.round(avgExamCost * 0.14),
  };

  const currentTotal = Object.values(breakdown).reduce((sum, value) => sum + value, 0);
  breakdown.surgery += avgCost - currentTotal;

  return breakdown;
};

const formatMetric = (value) => value.toLocaleString('zh-CN');

const createMockDoctor = ({
  id,
  name,
  title,
  cases,
  avgLos,
  avgCost,
  avgMaterialCost,
  avgMedicineCost,
  avgExamCost,
  patientIndex = 0,
}) => ({
  id,
  name,
  title,
  cases,
  avgLos: Number(avgLos.toFixed(2)),
  avgCost: Math.round(avgCost),
  avgMaterialCost: Math.round(avgMaterialCost),
  avgMedicineCost: Math.round(avgMedicineCost),
  avgExamCost: Math.round(avgExamCost),
  patients: mockPatients.slice(patientIndex, patientIndex + 1),
});

const buildGeneratedGroups = ({
  diseaseId,
  totalCases,
  avgLos,
  avgCost,
  avgMaterialCost,
  avgMedicineCost,
  avgExamCost,
  riskProfile = 'balanced',
  doctorNames = ['甲主任', '乙主任', '丙主任', '丁主任'],
  patientOffset = 0,
}) => {
  const casesA = Math.max(18, Math.round(totalCases * 0.38));
  const casesB = Math.max(16, Math.round(totalCases * 0.34));
  const casesC = Math.max(12, totalCases - casesA - casesB);
  const riskPatterns = {
    highLoss: [
      { name: 'A组', variance: 'risk', costDelta: 980, losDelta: 0.4 },
      { name: 'B组', variance: 'high', costDelta: 2140, losDelta: 1.1 },
      { name: 'C组', variance: 'neutral', costDelta: -460, losDelta: -0.3 },
    ],
    loss: [
      { name: 'A组', variance: 'neutral', costDelta: 420, losDelta: 0.2 },
      { name: 'B组', variance: 'risk', costDelta: 1260, losDelta: 0.8 },
      { name: 'C组', variance: 'good', costDelta: -820, losDelta: -0.4 },
    ],
    profit: [
      { name: 'A组', variance: 'good', costDelta: -1020, losDelta: -0.5 },
      { name: 'B组', variance: 'good', costDelta: -520, losDelta: -0.2 },
      { name: 'C组', variance: 'neutral', costDelta: 220, losDelta: 0.2 },
    ],
    balanced: [
      { name: 'A组', variance: 'good', costDelta: -460, losDelta: -0.2 },
      { name: 'B组', variance: 'neutral', costDelta: 160, losDelta: 0.1 },
      { name: 'C组', variance: 'risk', costDelta: 720, losDelta: 0.5 },
    ],
  };
  const groupCases = [casesA, casesB, casesC];
  const pattern = riskPatterns[riskProfile] ?? riskPatterns.balanced;

  return pattern.map((config, index) => {
    const groupAvgCost = Math.max(7800, avgCost + config.costDelta);
    const groupRatio = groupAvgCost / avgCost;
    const groupAvgLos = Math.max(2.8, avgLos + config.losDelta);
    const materialBias = index === 1 ? 0.08 : index === 2 ? -0.06 : 0;
    const medicineBias = config.variance === 'high' ? 0.07 : config.variance === 'good' ? -0.06 : 0;
    const examBias = index === 0 ? -0.03 : index === 2 ? 0.05 : 0.02;
    const leadCases = Math.max(8, Math.round(groupCases[index] * 0.56));
    const supportCases = Math.max(6, groupCases[index] - leadCases);

    return {
      id: `${diseaseId}-group-${index + 1}`,
      name: config.name,
      cases: groupCases[index],
      avgLos: Number(groupAvgLos.toFixed(2)),
      avgCost: Math.round(groupAvgCost),
      avgMaterialCost: Math.round(avgMaterialCost * (groupRatio + materialBias)),
      avgMedicineCost: Math.round(avgMedicineCost * (groupRatio + medicineBias)),
      avgExamCost: Math.round(avgExamCost * (groupRatio + examBias)),
      variance: config.variance,
      patients: mockPatients.slice((patientOffset + index) % 3, ((patientOffset + index) % 3) + 1),
      doctors: [
        createMockDoctor({
          id: `${diseaseId}-doctor-${index + 1}a`,
          name: doctorNames[index * 2] ?? `${config.name}负责人`,
          title: '主任医师',
          cases: leadCases,
          avgLos: groupAvgLos - 0.18,
          avgCost: groupAvgCost + 180,
          avgMaterialCost: avgMaterialCost * (groupRatio + materialBias + 0.02),
          avgMedicineCost: avgMedicineCost * (groupRatio + medicineBias + 0.02),
          avgExamCost: avgExamCost * (groupRatio + examBias),
          patientIndex: (patientOffset + index) % 3,
        }),
        createMockDoctor({
          id: `${diseaseId}-doctor-${index + 1}b`,
          name: doctorNames[index * 2 + 1] ?? `${config.name}协同`,
          title: '副主任医师',
          cases: supportCases,
          avgLos: groupAvgLos + 0.16,
          avgCost: groupAvgCost - 120,
          avgMaterialCost: avgMaterialCost * (groupRatio + materialBias - 0.02),
          avgMedicineCost: avgMedicineCost * (groupRatio + medicineBias - 0.02),
          avgExamCost: avgExamCost * (groupRatio + examBias + 0.01),
          patientIndex: (patientOffset + index + 1) % 3,
        }),
      ],
    };
  });
};

const createMockDisease = ({
  id,
  name,
  drgCode,
  balance,
  targetCost,
  totalCases,
  avgLos,
  avgCost,
  avgMaterialCost,
  avgMedicineCost,
  avgExamCost,
  riskProfile = 'balanced',
  doctorNames,
  patientOffset = 0,
}) => ({
  id,
  name,
  drgCode,
  balance,
  targetCost,
  summary: {
    totalCases,
    avgLos,
    avgCost,
    avgMaterialCost,
    avgMedicineCost,
    avgExamCost,
  },
  groups: buildGeneratedGroups({
    diseaseId: id,
    totalCases,
    avgLos,
    avgCost,
    avgMaterialCost,
    avgMedicineCost,
    avgExamCost,
    riskProfile,
    doctorNames,
    patientOffset,
  }),
});

const mergeAuditItemsWithGraph = (currentItems, graphItems) => {
  const graphItemsById = new Map(graphItems.map((item) => [item.id, item]));

  return currentItems.map((item) => {
    const graphItem = graphItemsById.get(item.id);

    if (!graphItem) {
      return item;
    }

    return {
      ...item,
      aiCoef: typeof graphItem.aiCoef === 'number' ? graphItem.aiCoef : item.aiCoef,
      aiReasoning: {
        ...item.aiReasoning,
        ...graphItem.aiReasoning,
        links:
          Array.isArray(graphItem.aiReasoning?.links) && graphItem.aiReasoning.links.length > 0
            ? graphItem.aiReasoning.links
            : item.aiReasoning.links,
      },
    };
  });
};

const departmentDiseaseBoards = [
  {
    id: 'dept-hbs',
    departmentName: '肝胆外科',
    departmentBalance: -6029,
    overview: {
      totalCases: 889,
      avgLos: 5.74,
      avgCost: 22310,
      avgMaterialCost: 7340,
      avgMedicineCost: 3210,
      avgExamCost: 2360,
    },
    diseases: [
      {
        id: 'd-gallstone',
        name: '胆囊结石伴慢性胆囊炎',
        drgCode: 'HB-LC-001',
        balance: -1464,
        targetCost: 19991,
        summary: {
          totalCases: 297,
          avgLos: 5.18,
          avgCost: 21455,
          avgMaterialCost: 6827,
          avgMedicineCost: 3026,
          avgExamCost: 2207,
        },
        groups: [
          {
            id: 'group-a',
            name: 'A教授医疗组',
            cases: 92,
            avgLos: 4.04,
            avgCost: 22618,
            avgMaterialCost: 7421,
            avgMedicineCost: 3450,
            avgExamCost: 1759,
            variance: 'risk',
            patients: [
              {
                visitId: 'ZY2026052101',
                name: '赵*梅',
                doctor: 'A教授',
                group: 'A教授医疗组',
                los: 4,
                cost: 23980,
                date: '2026-05-21',
                details: {
                  mainOrder: '腹腔镜下胆囊切除术 (LC)',
                  subOrders: ['血常规', '可吸收防粘连膜*1', '腹腔引流管*1'],
                  labReports: ['白细胞计数 11.2 x10^9/L (轻度偏高)', 'CRP 15 mg/L (轻度偏高)'],
                  imagingReports: ['【腹部超声】胆囊壁增厚，胆囊颈部结石嵌顿，周围少量渗出。'],
                  complications: '术中胆囊三角粘连较重，剥离时间延长。',
                },
              },
              {
                visitId: 'ZY2026052109',
                name: '冯*华',
                doctor: 'A教授',
                group: 'A教授医疗组',
                los: 5,
                cost: 22140,
                date: '2026-05-22',
                details: {
                  mainOrder: '腹腔镜下胆囊切除术 (LC)',
                  subOrders: ['拉氧头孢钠*3', '肝功能检查', '术后镇痛'],
                  labReports: ['ALT 48 U/L (轻度偏高)', '胆红素正常'],
                  imagingReports: ['【腹部CT】慢性胆囊炎伴胆囊多发结石，局部壁欠光整。'],
                  complications: '无明显并发症记录。',
                },
              },
            ],
            doctors: [
              {
                id: 'doctor-a1',
                name: 'A教授',
                title: '主任医师',
                cases: 51,
                avgLos: 3.98,
                avgCost: 23120,
                avgMaterialCost: 7580,
                avgMedicineCost: 3520,
                avgExamCost: 1690,
                patients: [
                  {
                    visitId: 'ZY2026052101',
                    name: '赵*梅',
                    doctor: 'A教授',
                    group: 'A教授医疗组',
                    los: 4,
                    cost: 23980,
                    date: '2026-05-21',
                    details: {
                      mainOrder: '腹腔镜下胆囊切除术 (LC)',
                      subOrders: ['血常规', '可吸收防粘连膜*1', '腹腔引流管*1'],
                      labReports: ['白细胞计数 11.2 x10^9/L (轻度偏高)', 'CRP 15 mg/L (轻度偏高)'],
                      imagingReports: ['【腹部超声】胆囊壁增厚，胆囊颈部结石嵌顿，周围少量渗出。'],
                      complications: '术中胆囊三角粘连较重，剥离时间延长。',
                    },
                  },
                ],
              },
              {
                id: 'doctor-a2',
                name: '周医生',
                title: '副主任医师',
                cases: 41,
                avgLos: 4.12,
                avgCost: 21990,
                avgMaterialCost: 7190,
                avgMedicineCost: 3360,
                avgExamCost: 1810,
                patients: [
                  {
                    visitId: 'ZY2026052109',
                    name: '冯*华',
                    doctor: '周医生',
                    group: 'A教授医疗组',
                    los: 5,
                    cost: 22140,
                    date: '2026-05-22',
                    details: {
                      mainOrder: '腹腔镜下胆囊切除术 (LC)',
                      subOrders: ['拉氧头孢钠*3', '肝功能检查', '术后镇痛'],
                      labReports: ['ALT 48 U/L (轻度偏高)', '胆红素正常'],
                      imagingReports: ['【腹部CT】慢性胆囊炎伴胆囊多发结石，局部壁欠光整。'],
                      complications: '无明显并发症记录。',
                    },
                  },
                ],
              },
            ],
          },
          {
            id: 'group-b',
            name: 'B教授医疗组',
            cases: 58,
            avgLos: 5.64,
            avgCost: 20897,
            avgMaterialCost: 6813,
            avgMedicineCost: 2989,
            avgExamCost: 2627,
            variance: 'neutral',
            patients: [
              {
                visitId: 'ZY2026051807',
                name: '孙*玲',
                doctor: 'B教授',
                group: 'B教授医疗组',
                los: 6,
                cost: 20460,
                date: '2026-05-18',
                details: {
                  mainOrder: '腹腔镜下胆囊切除术 (LC)',
                  subOrders: ['血生化', '腹部CT', '常规抗感染治疗'],
                  labReports: ['血糖 8.9 mmol/L (偏高)', '总胆红素 29 μmol/L (轻度偏高)'],
                  imagingReports: ['【腹部CT】胆囊结石伴慢性炎症，胆囊周边轻度粘连。'],
                  complications: '糖尿病基础病管理中。',
                },
              },
            ],
            doctors: [
              {
                id: 'doctor-b1',
                name: 'B教授',
                title: '主任医师',
                cases: 33,
                avgLos: 5.42,
                avgCost: 20630,
                avgMaterialCost: 6700,
                avgMedicineCost: 2890,
                avgExamCost: 2550,
                patients: [
                  {
                    visitId: 'ZY2026051807',
                    name: '孙*玲',
                    doctor: 'B教授',
                    group: 'B教授医疗组',
                    los: 6,
                    cost: 20460,
                    date: '2026-05-18',
                    details: {
                      mainOrder: '腹腔镜下胆囊切除术 (LC)',
                      subOrders: ['血生化', '腹部CT', '常规抗感染治疗'],
                      labReports: ['血糖 8.9 mmol/L (偏高)', '总胆红素 29 μmol/L (轻度偏高)'],
                      imagingReports: ['【腹部CT】胆囊结石伴慢性炎症，胆囊周边轻度粘连。'],
                      complications: '糖尿病基础病管理中。',
                    },
                  },
                ],
              },
              {
                id: 'doctor-b2',
                name: '陈医生',
                title: '主治医师',
                cases: 25,
                avgLos: 5.93,
                avgCost: 21250,
                avgMaterialCost: 6960,
                avgMedicineCost: 3110,
                avgExamCost: 2710,
                patients: mockPatients.slice(0, 1),
              },
            ],
          },
          {
            id: 'group-c',
            name: 'C教授医疗组',
            cases: 43,
            avgLos: 4.05,
            avgCost: 17902,
            avgMaterialCost: 4451,
            avgMedicineCost: 1822,
            avgExamCost: 2028,
            variance: 'good',
            patients: [
              {
                visitId: 'ZY2026051604',
                name: '邱*娟',
                doctor: 'C教授',
                group: 'C教授医疗组',
                los: 4,
                cost: 17680,
                date: '2026-05-16',
                details: {
                  mainOrder: '腹腔镜下胆囊切除术 (日间化管理)',
                  subOrders: ['心电图', '超声复查', '术后早期进食指导'],
                  labReports: ['白细胞计数 7.2 x10^9/L (正常)', '肝酶正常'],
                  imagingReports: ['【腹部超声】胆囊多发结石，未见明显急性炎症征象。'],
                  complications: '无明显并发症记录。',
                },
              },
            ],
            doctors: [
              {
                id: 'doctor-c1',
                name: 'C教授',
                title: '主任医师',
                cases: 26,
                avgLos: 3.92,
                avgCost: 17580,
                avgMaterialCost: 4310,
                avgMedicineCost: 1760,
                avgExamCost: 1980,
                patients: [
                  {
                    visitId: 'ZY2026051604',
                    name: '邱*娟',
                    doctor: 'C教授',
                    group: 'C教授医疗组',
                    los: 4,
                    cost: 17680,
                    date: '2026-05-16',
                    details: {
                      mainOrder: '腹腔镜下胆囊切除术 (日间化管理)',
                      subOrders: ['心电图', '超声复查', '术后早期进食指导'],
                      labReports: ['白细胞计数 7.2 x10^9/L (正常)', '肝酶正常'],
                      imagingReports: ['【腹部超声】胆囊多发结石，未见明显急性炎症征象。'],
                      complications: '无明显并发症记录。',
                    },
                  },
                ],
              },
              {
                id: 'doctor-c2',
                name: '林医生',
                title: '副主任医师',
                cases: 17,
                avgLos: 4.23,
                avgCost: 18390,
                avgMaterialCost: 4670,
                avgMedicineCost: 1910,
                avgExamCost: 2100,
                patients: mockPatients.slice(1, 2),
              },
            ],
          },
          {
            id: 'group-d',
            name: 'D教授医疗组',
            cases: 39,
            avgLos: 7.03,
            avgCost: 24042,
            avgMaterialCost: 8707,
            avgMedicineCost: 3726,
            avgExamCost: 2332,
            variance: 'high',
            patients: [
              {
                visitId: 'ZY2026052412',
                name: '蒋*国',
                doctor: 'D教授',
                group: 'D教授医疗组',
                los: 8,
                cost: 25620,
                date: '2026-05-24',
                details: {
                  mainOrder: '腹腔镜下胆囊切除术 (LC) + 胆总管探查',
                  subOrders: ['MRCP', '拉氧头孢钠*6', '防粘连膜*1', '腹腔引流管*1'],
                  labReports: ['总胆红素 92 μmol/L (异常偏高)', '降钙素原 0.72 ng/mL (偏高)'],
                  imagingReports: ['【MRCP】胆总管结石伴上段扩张，局部炎性水肿明显。'],
                  complications: '伴发梗阻性黄疸，术后抗感染周期较长。',
                },
              },
            ],
            doctors: [
              {
                id: 'doctor-d1',
                name: 'D教授',
                title: '主任医师',
                cases: 21,
                avgLos: 7.31,
                avgCost: 24710,
                avgMaterialCost: 8960,
                avgMedicineCost: 3850,
                avgExamCost: 2390,
                patients: [
                  {
                    visitId: 'ZY2026052412',
                    name: '蒋*国',
                    doctor: 'D教授',
                    group: 'D教授医疗组',
                    los: 8,
                    cost: 25620,
                    date: '2026-05-24',
                    details: {
                      mainOrder: '腹腔镜下胆囊切除术 (LC) + 胆总管探查',
                      subOrders: ['MRCP', '拉氧头孢钠*6', '防粘连膜*1', '腹腔引流管*1'],
                      labReports: ['总胆红素 92 μmol/L (异常偏高)', '降钙素原 0.72 ng/mL (偏高)'],
                      imagingReports: ['【MRCP】胆总管结石伴上段扩张，局部炎性水肿明显。'],
                      complications: '伴发梗阻性黄疸，术后抗感染周期较长。',
                    },
                  },
                ],
              },
              {
                id: 'doctor-d2',
                name: '郭医生',
                title: '主治医师',
                cases: 18,
                avgLos: 6.71,
                avgCost: 23260,
                avgMaterialCost: 8410,
                avgMedicineCost: 3580,
                avgExamCost: 2260,
                patients: mockPatients.slice(2, 3),
              },
            ],
          },
        ],
      },
      createMockDisease({
        id: 'd-bileduct',
        name: '胆总管结石伴梗阻',
        drgCode: 'HB-CBD-007',
        balance: -2285,
        targetCost: 26750,
        totalCases: 84,
        avgLos: 7.42,
        avgCost: 29035,
        avgMaterialCost: 9820,
        avgMedicineCost: 4520,
        avgExamCost: 3180,
        riskProfile: 'highLoss',
        doctorNames: ['E教授', '何医生', 'F教授', '彭医生', 'G教授', '姚医生'],
        patientOffset: 1,
      }),
      createMockDisease({
        id: 'd-acute-chole',
        name: '急性胆囊炎',
        drgCode: 'HB-ACC-004',
        balance: -1180,
        targetCost: 21350,
        totalCases: 164,
        avgLos: 6.12,
        avgCost: 22530,
        avgMaterialCost: 7080,
        avgMedicineCost: 3340,
        avgExamCost: 2480,
        riskProfile: 'loss',
        doctorNames: ['韩主任', '钱医生', '沈主任', '蒋医生', '魏主任', '陶医生'],
      }),
      createMockDisease({
        id: 'd-hepatolith',
        name: '肝内胆管结石',
        drgCode: 'HB-IHD-011',
        balance: -640,
        targetCost: 24880,
        totalCases: 118,
        avgLos: 6.48,
        avgCost: 25520,
        avgMaterialCost: 7930,
        avgMedicineCost: 3380,
        avgExamCost: 2860,
        riskProfile: 'balanced',
        doctorNames: ['宋主任', '郑医生', '谢主任', '曹医生', '许主任', '袁医生'],
        patientOffset: 1,
      }),
      createMockDisease({
        id: 'd-gallbladder-polyp',
        name: '胆囊息肉',
        drgCode: 'HB-GBP-013',
        balance: 560,
        targetCost: 16820,
        totalCases: 96,
        avgLos: 3.72,
        avgCost: 16260,
        avgMaterialCost: 4620,
        avgMedicineCost: 1790,
        avgExamCost: 1650,
        riskProfile: 'profit',
        doctorNames: ['吕主任', '苏医生', '鲁主任', '潘医生', '冯主任', '昌医生'],
        patientOffset: 2,
      }),
      createMockDisease({
        id: 'd-hepatic-abscess',
        name: '肝脓肿',
        drgCode: 'HB-LAB-020',
        balance: -1740,
        targetCost: 28100,
        totalCases: 58,
        avgLos: 8.24,
        avgCost: 29840,
        avgMaterialCost: 8650,
        avgMedicineCost: 4310,
        avgExamCost: 3520,
        riskProfile: 'highLoss',
        doctorNames: ['顾主任', '邵医生', '贺主任', '龚医生', '樊主任', '柯医生'],
      }),
      createMockDisease({
        id: 'd-liver-cyst',
        name: '肝囊肿',
        drgCode: 'HB-LCY-016',
        balance: 720,
        targetCost: 15400,
        totalCases: 72,
        avgLos: 4.26,
        avgCost: 14680,
        avgMaterialCost: 3950,
        avgMedicineCost: 1580,
        avgExamCost: 1490,
        riskProfile: 'profit',
        doctorNames: ['柏主任', '尹医生', '范主任', '章医生', '彭主任', '贾医生'],
        patientOffset: 2,
      }),
    ],
  },
  {
    id: 'dept-gi',
    departmentName: '胃肠外科',
    departmentBalance: 1805,
    overview: {
      totalCases: 783,
      avgLos: 5.18,
      avgCost: 18620,
      avgMaterialCost: 5380,
      avgMedicineCost: 2760,
      avgExamCost: 2120,
    },
    diseases: [
      createMockDisease({
        id: 'd-appendix',
        name: '急性阑尾炎',
        drgCode: 'GI-APP-002',
        balance: 835,
        targetCost: 19175,
        totalCases: 143,
        avgLos: 4.36,
        avgCost: 18340,
        avgMaterialCost: 5230,
        avgMedicineCost: 2870,
        avgExamCost: 1985,
        riskProfile: 'profit',
        doctorNames: ['汪主任', '蒋医生', '毛主任', '康医生', '章主任', '毕医生'],
      }),
      createMockDisease({
        id: 'd-bowel-obstruction',
        name: '肠梗阻',
        drgCode: 'GI-OBS-006',
        balance: -920,
        targetCost: 20540,
        totalCases: 134,
        avgLos: 6.35,
        avgCost: 21460,
        avgMaterialCost: 5620,
        avgMedicineCost: 3040,
        avgExamCost: 2380,
        riskProfile: 'loss',
        doctorNames: ['孔主任', '黎医生', '任主任', '邹医生', '邢主任', '唐医生'],
        patientOffset: 1,
      }),
      createMockDisease({
        id: 'd-colon-cancer',
        name: '结肠恶性肿瘤',
        drgCode: 'GI-CRC-012',
        balance: 1460,
        targetCost: 28420,
        totalCases: 88,
        avgLos: 7.82,
        avgCost: 26960,
        avgMaterialCost: 7540,
        avgMedicineCost: 3380,
        avgExamCost: 3140,
        riskProfile: 'profit',
        doctorNames: ['杜主任', '夏医生', '高主任', '闫医生', '石主任', '武医生'],
      }),
      createMockDisease({
        id: 'd-hernia',
        name: '腹股沟疝',
        drgCode: 'GI-HER-009',
        balance: 980,
        targetCost: 17360,
        totalCases: 126,
        avgLos: 3.94,
        avgCost: 16380,
        avgMaterialCost: 4360,
        avgMedicineCost: 1610,
        avgExamCost: 1570,
        riskProfile: 'profit',
        doctorNames: ['白主任', '龙医生', '叶主任', '左医生', '申主任', '聂医生'],
        patientOffset: 2,
      }),
      createMockDisease({
        id: 'd-gastric-perforation',
        name: '胃穿孔',
        drgCode: 'GI-GPF-018',
        balance: -1580,
        targetCost: 24860,
        totalCases: 74,
        avgLos: 7.26,
        avgCost: 26440,
        avgMaterialCost: 6910,
        avgMedicineCost: 3290,
        avgExamCost: 2860,
        riskProfile: 'highLoss',
        doctorNames: ['施主任', '褚医生', '易主任', '葛医生', '邱主任', '欧医生'],
      }),
      createMockDisease({
        id: 'd-hemorrhoids',
        name: '混合痔',
        drgCode: 'GI-HEM-021',
        balance: 420,
        targetCost: 14950,
        totalCases: 102,
        avgLos: 3.16,
        avgCost: 14530,
        avgMaterialCost: 3820,
        avgMedicineCost: 1490,
        avgExamCost: 1360,
        riskProfile: 'profit',
        doctorNames: ['程主任', '狄医生', '齐主任', '瞿医生', '祁主任', '米医生'],
        patientOffset: 1,
      }),
      createMockDisease({
        id: 'd-colorectal-polyp',
        name: '结直肠息肉',
        drgCode: 'GI-CRP-024',
        balance: 610,
        targetCost: 13820,
        totalCases: 116,
        avgLos: 2.84,
        avgCost: 13210,
        avgMaterialCost: 3510,
        avgMedicineCost: 1320,
        avgExamCost: 1280,
        riskProfile: 'profit',
        doctorNames: ['郝主任', '倪医生', '傅主任', '邓医生', '邵主任', '纪医生'],
        patientOffset: 2,
      }),
    ],
  },
];

export default function DIPAuditCenter() {
  const [items, setItems] = useState(auditItems);
  const [patientDrawerOpen, setPatientDrawerOpen] = useState(false);
  const [activeItemName, setActiveItemName] = useState('');
  const [expandedAI, setExpandedAI] = useState(null);
  const [expandedPatient, setExpandedPatient] = useState(null);
  const [auditFilter, setAuditFilter] = useState('all');
  const [activeView, setActiveView] = useState('dashboard');
  const [dashboardLevel, setDashboardLevel] = useState('overview');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState(departmentDiseaseBoards[0].id);
  const [selectedDiseaseId, setSelectedDiseaseId] = useState(
    departmentDiseaseBoards[0].diseases[0].id
  );
  const [selectedCockpitDepartmentName, setSelectedCockpitDepartmentName] = useState(null);
  const [expandedGroupId, setExpandedGroupId] = useState('group-c');
  const [drawerPatients, setDrawerPatients] = useState(mockPatients);
  const [graphState, setGraphState] = useState({
    status: 'loading',
    message: '正在检测 Neo4j 图谱服务...',
    configured: false,
    database: 'neo4j',
  });
  const [graphLastSync, setGraphLastSync] = useState(null);
  const [activeAnalysisDetail, setActiveAnalysisDetail] = useState(null);
  const [activeTrendPoint, setActiveTrendPoint] = useState(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantMessages, setAssistantMessages] = useState([]);

  const handleBatchAcceptNormal = () => {
    setItems((currentItems) =>
      currentItems.map((item) =>
        !item.isAlert ? { ...item, status: 'accepted', currentCoef: item.aiCoef } : item
      )
    );
  };

  const handleAction = (id, action, newCoef = null) => {
    setItems((currentItems) =>
      currentItems.map((item) => {
        if (item.id !== id) {
          return item;
        }

        return {
          ...item,
          status: action,
          currentCoef: newCoef !== null ? Number.parseFloat(newCoef) : item.aiCoef,
        };
      })
    );
    setExpandedAI(null);
  };

  useEffect(() => {
    let cancelled = false;

    const loadGraphContext = async () => {
      try {
        const health = await fetchGraphHealth();

        if (cancelled) {
          return;
        }

        setGraphState(health);

        if (!health.ok) {
          return;
        }

        const graphPayload = await fetchGraphAuditItems(auditItems);

        if (cancelled) {
          return;
        }

        setItems((currentItems) => mergeAuditItemsWithGraph(currentItems, graphPayload.items || []));
        setGraphLastSync(
          new Date().toLocaleString('zh-CN', {
            hour12: false,
          })
        );
      } catch (error) {
        if (cancelled) {
          return;
        }

        setGraphState({
          status: 'error',
          configured: true,
          database: 'neo4j',
          message: error.message,
        });
      }
    };

    loadGraphContext();

    return () => {
      cancelled = true;
    };
  }, []);

  const currentDepartment =
    departmentDiseaseBoards.find((department) => department.id === selectedDepartmentId) ??
    departmentDiseaseBoards[0];
  const currentDisease =
    currentDepartment.diseases.find((disease) => disease.id === selectedDiseaseId) ??
    currentDepartment.diseases[0];
  const graphEnhancedAlertCount = items.filter((item) => item.aiReasoning?.source === 'neo4j').length;
  const variancePriority = {
    high: 3,
    risk: 2,
    neutral: 1,
    good: 0,
  };
  const getPriorityGroup = (groups = []) =>
    [...groups].sort(
      (left, right) =>
        (variancePriority[right.variance] ?? 0) - (variancePriority[left.variance] ?? 0) ||
        right.avgCost - left.avgCost
    )[0] ?? groups[0] ?? null;

  const currentDiseaseAiSuggestions = [
    {
      category: '技径',
      accent: 'text-sky-700',
      bg: 'bg-sky-50',
      title: '路径必选项执行不足',
      summary:
        'AI 发现当前病种在血清碱性磷酸酶、跌倒/坠床风险评估、D-二聚体测定、淀粉酶测定等项目上的执行率偏低，存在检验检查不足的可能。',
      items: [
        '建议科室将低执行率项目固化到术前检查模板，并在入院 24 小时内触发缺项提醒。',
        '建议对照 C 教授医疗组的标准路径模板，补齐围术期检验和风险评估节点。',
      ],
      impact: '预计降低路径漏项率 18%',
    },
    {
      category: '耗径',
      accent: 'text-amber-700',
      bg: 'bg-amber-50',
      title: '高值耗材使用存在不必要上浮',
      summary:
        '由于部分病例复杂度不足以支撑高值耗材使用，材料费异常主要集中在防粘连膜和部分一次性耗材选择上。',
      items: [
        'A 教授医疗组 7 例中 4 例使用了微型钨针消融电极，建议优先回归低价电刀或复用路径。',
        'B、E 教授医疗组存在可吸收医用膜使用偏多现象，建议仅对重度粘连或高感染风险病例开放。',
      ],
      impact: '预计材料费下降 8% - 12%',
    },
    {
      category: '药径',
      accent: 'text-rose-700',
      bg: 'bg-rose-50',
      title: '抗菌药物与辅助用药结构不优',
      summary:
        'AI 识别出头孢类和部分补益类用药使用偏多，且特殊级抗菌药存在前置条件不足的问题，药费结构仍有压缩空间。',
      items: [
        'A 教授医疗组头孢类使用较多，建议回归病原学证据驱动，减少经验性升级用药。',
        'G 教授医疗组在益气补血类中成药和肠外营养补充上的均例费用偏高，建议复核适应证。',
      ],
      impact: '预计药费下降 6% - 9%',
    },
  ];
  const currentDiseaseChargeItems = [
    {
      id: 'charge-material-adhesion',
      category: '耗材',
      name: '可吸收防粘连膜',
      currentUsageRate: '35%',
      benchmarkUsageRate: '12%',
      currentCoef: items.find((item) => item.id === 'I001')?.currentCoef ?? 0.28,
      suggestedCoef: items.find((item) => item.id === 'I001')?.aiCoef ?? 0.12,
      avgCost: 890,
      actualCases: 52,
      riskLevel: '高',
      reason: '复杂度不足病例使用偏多，集中推高材料费。',
      patients: mockPatients.slice(0, 2),
      relatedAuditItemId: 'I001',
    },
    {
      id: 'charge-drug-latamoxef',
      category: '药品',
      name: '拉氧头孢钠',
      currentUsageRate: '42%',
      benchmarkUsageRate: '5%',
      currentCoef: items.find((item) => item.id === 'I002')?.currentCoef ?? 0.4,
      suggestedCoef: items.find((item) => item.id === 'I002')?.aiCoef ?? 0.05,
      avgCost: 120,
      actualCases: 170,
      riskLevel: '高',
      reason: '特殊使用级抗菌药前置条件不足，经验性升级用药偏多。',
      patients: mockPatients.slice(1, 3),
      relatedAuditItemId: 'I002',
    },
    {
      id: 'charge-exam-ddimer',
      category: '检验',
      name: 'D-二聚体测定',
      currentUsageRate: '88%',
      benchmarkUsageRate: '95%',
      currentCoef: items.find((item) => item.id === 'I004')?.currentCoef ?? 0.9,
      suggestedCoef: items.find((item) => item.id === 'I004')?.aiCoef ?? 0.9,
      avgCost: 68,
      actualCases: 261,
      riskLevel: '中',
      reason: '执行率略低于路径基线，存在漏做和时点滞后的问题。',
      patients: mockPatients.slice(0, 1),
      relatedAuditItemId: 'I004',
    },
    {
      id: 'charge-exam-alp',
      category: '检验',
      name: '血清碱性磷酸酶',
      currentUsageRate: '95%',
      benchmarkUsageRate: '96%',
      currentCoef: items.find((item) => item.id === 'I003')?.currentCoef ?? 1,
      suggestedCoef: items.find((item) => item.id === 'I003')?.aiCoef ?? 1,
      avgCost: 24,
      actualCases: 282,
      riskLevel: '低',
      reason: '路径执行稳定，可作为标准模板继续固化。',
      patients: mockPatients.slice(0, 1),
      relatedAuditItemId: 'I003',
    },
    {
      id: 'charge-material-trocar',
      category: '耗材',
      name: '一次性腔镜穿刺器',
      currentUsageRate: '98%',
      benchmarkUsageRate: '98%',
      currentCoef: items.find((item) => item.id === 'I005')?.currentCoef ?? 1,
      suggestedCoef: items.find((item) => item.id === 'I005')?.aiCoef ?? 1,
      avgCost: 460,
      actualCases: 291,
      riskLevel: '低',
      reason: '使用率与病种路径一致，当前以规范使用为主。',
      patients: mockPatients.slice(0, 2),
      relatedAuditItemId: 'I005',
    },
  ];
  const chargeItemsNeedingOptimization = currentDiseaseChargeItems.filter(
    (item) => Math.abs(item.currentCoef - item.suggestedCoef) >= 0.05
  );
  const estimatedRecoverableAmount = chargeItemsNeedingOptimization.reduce((sum, item) => {
    const coefficientGap = Math.max(item.currentCoef - item.suggestedCoef, 0);
    return sum + Math.round(item.avgCost * item.actualCases * coefficientGap * 0.36);
  }, 0);
  const compactAiReasons = currentDiseaseAiSuggestions.slice(0, 3);
  const assistantScope =
    activeView === 'audit'
      ? 'audit'
      : activeView === 'dashboard' && dashboardLevel === 'disease'
        ? 'disease'
        : activeView === 'dashboard' && dashboardLevel === 'department'
          ? 'department'
          : 'overview';
  const assistantSuggestions =
    assistantScope === 'audit'
      ? ['现在有哪些重点干预项？', '待处理项目还有多少？', '哪个项目系数差异最大？']
      : assistantScope === 'disease'
        ? ['这个病种超支多少？', '最高风险医疗组是谁？', '还有多少改善空间？']
        : assistantScope === 'department'
          ? ['这个科室亏损多少？', '科室最差病种是哪一个？', '病例量有多少？']
          : ['全院DIP结余多少？', '当前最大亏损科室是哪一个？', '亏损病种有多少？'];
  const getAssistantIntro = () => {
    if (assistantScope === 'audit') {
      return '我是智能问数助手，可以直接回答规则审核中心里的报警项、待处理数量、系数差异和图谱接入情况。';
    }

    if (assistantScope === 'disease') {
      return `我是智能问数助手，当前聚焦 ${currentDisease.name}，可以继续追问病种超支、风险医疗组、改善空间和收费项目偏差。`;
    }

    if (assistantScope === 'department') {
      return `我是智能问数助手，当前聚焦 ${currentDepartment.departmentName}，可以继续追问科室盈亏、病例量、重点病种和均费情况。`;
    }

    if (assistantScope === 'overview') {
      return '我是智能问数助手，当前聚焦全院经营大盘，可以继续追问全院结余、最大亏损科室、亏损病种数和风险概况。';
    }

    return '';
  };
  const buildAssistantReply = (question) => {
    const normalizedQuestion = question.replace(/\s+/g, '');

    if (assistantScope === 'audit') {
      const maxGapItem =
        [...items]
          .map((item) => ({
            ...item,
            coefGap: Number((item.currentCoef - item.aiCoef).toFixed(2)),
          }))
          .sort((left, right) => right.coefGap - left.coefGap)[0] ?? null;

      if (
        normalizedQuestion.includes('重点') ||
        normalizedQuestion.includes('报警') ||
        normalizedQuestion.includes('干预')
      ) {
        return `当前共有 ${alertItems.length} 个重点干预项：${alertItems
          .map((item) => item.name)
          .join('、')}。`;
      }

      if (
        normalizedQuestion.includes('待处理') ||
        normalizedQuestion.includes('未处理') ||
        normalizedQuestion.includes('待办')
      ) {
        return `当前待处理的重点干预项有 ${pendingAlertCount} 个；全部审核项共 ${items.length} 个，其中已完成签署或调整 ${acceptedCount} 个。`;
      }

      if (
        normalizedQuestion.includes('系数') ||
        normalizedQuestion.includes('差异') ||
        normalizedQuestion.includes('降幅')
      ) {
        return maxGapItem
          ? `当前系数差异最大的项目是 ${maxGapItem.name}，上期核定系数 ${maxGapItem.currentCoef.toFixed(2)}，AI 推荐 ${maxGapItem.aiCoef.toFixed(2)}，建议下调 ${maxGapItem.coefGap.toFixed(2)}。`
          : '当前没有识别到明显的系数差异项。';
      }

      if (
        normalizedQuestion.includes('图谱') ||
        normalizedQuestion.includes('neo4j') ||
        normalizedQuestion.includes('知识')
      ) {
        return graphState.ok
          ? `Neo4j 图谱已接入，当前数据库为 ${graphState.database}，本页已有 ${graphEnhancedAlertCount} 个审核项读到了图谱证据。`
          : `当前图谱未接通，状态为 ${graphState.status ?? 'unknown'}，页面仍在使用内置 mock 审核证据。`;
      }

      return `当前审核中心共有 ${items.length} 个项目，其中重点干预 ${alertItems.length} 个、常规路径相符 ${successItems.length} 个。你也可以继续问我待处理数、最大系数差异项，或者图谱是否已接通。`;
    }

    if (assistantScope === 'disease') {
      if (
        normalizedQuestion.includes('超支') ||
        normalizedQuestion.includes('结余') ||
        normalizedQuestion.includes('偏差')
      ) {
        return `${currentDisease.name} 当前病种定额为 ¥${currentDisease.targetCost.toLocaleString(
          'zh-CN'
        )}，实际均费 ¥${currentDisease.summary.avgCost.toLocaleString(
          'zh-CN'
        )}，${diseaseVarianceAmount > 0 ? `超支 ¥${Math.abs(diseaseVarianceAmount).toLocaleString('zh-CN')}` : `结余 ¥${Math.abs(diseaseVarianceAmount).toLocaleString('zh-CN')}`}。`;
      }

      if (
        normalizedQuestion.includes('风险组') ||
        normalizedQuestion.includes('医疗组') ||
        normalizedQuestion.includes('最高风险')
      ) {
        return highestRiskGroup
          ? `当前最高风险医疗组是 ${highestRiskGroup.name}，均费 ¥${highestRiskGroup.avgCost.toLocaleString(
              'zh-CN'
            )}，共 ${highestRiskGroup.cases} 例，平均住院 ${highestRiskGroup.avgLos} 天。`
          : '当前还没有识别出明确的高风险医疗组。';
      }

      if (
        normalizedQuestion.includes('改善') ||
        normalizedQuestion.includes('空间') ||
        normalizedQuestion.includes('挽回')
      ) {
        return `当前病种有 ${chargeItemsNeedingOptimization.length} 个收费项目存在优化空间，预计可改善金额约 ¥${estimatedRecoverableAmount.toLocaleString(
          'zh-CN'
        )}。`;
      }

      if (
        normalizedQuestion.includes('收费') ||
        normalizedQuestion.includes('项目') ||
        normalizedQuestion.includes('耗材') ||
        normalizedQuestion.includes('药品')
      ) {
        return chargeItemsNeedingOptimization.length
          ? `当前最值得继续追的收费项目有：${chargeItemsNeedingOptimization
              .slice(0, 3)
              .map((item) => `${item.name}(建议系数 ${item.suggestedCoef.toFixed(2)})`)
              .join('、')}。`
          : '当前病种收费项目整体较平稳，没有明显需要继续下调的项目。';
      }

      return `当前病种是 ${currentDisease.name}，总病例 ${currentDisease.summary.totalCases} 例，目标费用 ¥${currentDisease.targetCost.toLocaleString(
        'zh-CN'
      )}。你可以继续问我超支金额、最高风险医疗组，或者还有多少改善空间。`;
    }

    if (assistantScope === 'department') {
      const departmentLossDiseases = [...currentDepartment.diseases]
        .filter((disease) => disease.balance < 0)
        .sort((left, right) => left.balance - right.balance);
      const topDepartmentLossDisease = departmentLossDiseases[0] ?? currentDepartment.diseases[0];

      if (
        normalizedQuestion.includes('亏损') ||
        normalizedQuestion.includes('结余') ||
        normalizedQuestion.includes('盈亏')
      ) {
        return `${currentDepartment.departmentName} 当前 ${currentDepartment.departmentBalance >= 0 ? `结余 +¥${currentDepartment.departmentBalance.toLocaleString('zh-CN')}` : `亏损 ¥${Math.abs(currentDepartment.departmentBalance).toLocaleString('zh-CN')}`}，总病例 ${currentDepartment.overview.totalCases} 例，次均费用 ¥${currentDepartment.overview.avgCost.toLocaleString('zh-CN')}。`;
      }

      if (
        normalizedQuestion.includes('病种') ||
        normalizedQuestion.includes('最差') ||
        normalizedQuestion.includes('风险')
      ) {
        return topDepartmentLossDisease
          ? `${currentDepartment.departmentName} 当前压力最大的病种是 ${topDepartmentLossDisease.name}，${topDepartmentLossDisease.balance >= 0 ? `结余 +¥${topDepartmentLossDisease.balance.toLocaleString('zh-CN')}` : `亏损 ¥${Math.abs(topDepartmentLossDisease.balance).toLocaleString('zh-CN')}`}。`
          : '当前还没有识别出明显的重点病种。';
      }

      if (
        normalizedQuestion.includes('病例') ||
        normalizedQuestion.includes('人次') ||
        normalizedQuestion.includes('均费')
      ) {
        return `${currentDepartment.departmentName} 当前共有 ${currentDepartment.overview.totalCases} 例，平均住院 ${currentDepartment.overview.avgLos} 天，次均费用 ¥${currentDepartment.overview.avgCost.toLocaleString('zh-CN')}。`;
      }

      return `当前科室是 ${currentDepartment.departmentName}，总病例 ${currentDepartment.overview.totalCases} 例。你可以继续问我科室盈亏、最差病种，或者当前均费和住院天数。`;
    }

    if (assistantScope === 'overview') {
      if (
        normalizedQuestion.includes('结余') ||
        normalizedQuestion.includes('盈余') ||
        normalizedQuestion.includes('盈亏')
      ) {
        return `当前全院 DIP ${hospitalBalance >= 0 ? `结余 +${hospitalBalance.toLocaleString('zh-CN')}` : `亏损 -${Math.abs(hospitalBalance).toLocaleString('zh-CN')}`} 万元，出院病例 ${hospitalTotalCases.toLocaleString('zh-CN')} 人。`;
      }

      if (
        normalizedQuestion.includes('科室') ||
        normalizedQuestion.includes('最大亏损') ||
        normalizedQuestion.includes('亏损科室')
      ) {
        return executiveTopLossZone
          ? `当前最大亏损科室是 ${executiveTopLossZone.name}，亏损 ${Math.abs(executiveTopLossZone.balance).toFixed(2)} 万元。`
          : '当前没有识别出亏损科室。';
      }

      if (
        normalizedQuestion.includes('病种') ||
        normalizedQuestion.includes('亏损病种') ||
        normalizedQuestion.includes('风险病组')
      ) {
        return `当前亏损病种共有 ${lossDiseases.length} 个，最大亏损病种是 ${topLossDisease?.name ?? '暂无'}；低风险病组占比 ${lowRiskGroupRate}%。`;
      }

      return `当前全院总览显示：DIP ${hospitalBalance >= 0 ? `结余 +${hospitalBalance.toLocaleString('zh-CN')}` : `亏损 -${Math.abs(hospitalBalance).toLocaleString('zh-CN')}`} 万元，亏损病种 ${lossDiseases.length} 个。你也可以继续问我最大亏损科室或风险病组情况。`;
    }

    return '当前页面暂未开放智能问数。';
  };

  useEffect(() => {
    if (!assistantScope) {
      setAssistantOpen(false);
      setAssistantMessages([]);
      setAssistantInput('');
      return;
    }

    setAssistantMessages([
      {
        id: `${assistantScope}-${currentDisease.id}-${activeView}`,
        role: 'assistant',
        text: getAssistantIntro(),
      },
    ]);
    setAssistantInput('');
  }, [assistantScope, activeView, currentDisease.id, currentDisease.name]);

  const submitAssistantQuestion = (question) => {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || !assistantScope) {
      return;
    }

    setAssistantMessages((currentMessages) => [
      ...currentMessages,
      {
        id: `user-${Date.now()}`,
        role: 'user',
        text: trimmedQuestion,
      },
      {
        id: `assistant-${Date.now() + 1}`,
        role: 'assistant',
        text: buildAssistantReply(trimmedQuestion),
      },
    ]);
    setAssistantInput('');
  };
  const diseaseVarianceAmount = currentDisease.summary.avgCost - currentDisease.targetCost;
  const diseaseVarianceRate = currentDisease.targetCost
    ? ((Math.abs(diseaseVarianceAmount) / currentDisease.targetCost) * 100).toFixed(1)
    : '0.0';
  const highestRiskGroup = getPriorityGroup(currentDisease.groups);
  const benchmarkGroup =
    currentDisease.groups.find((group) => group.variance === 'good') ??
    [...currentDisease.groups].sort((left, right) => left.avgCost - right.avgCost)[0] ??
    null;
  const displayGroups = [...currentDisease.groups].sort(
    (left, right) =>
      (variancePriority[right.variance] ?? 0) - (variancePriority[left.variance] ?? 0) ||
      right.avgCost - left.avgCost
  );
  const summaryBreakdown = buildCostBreakdown(currentDisease.summary);

  const openPatientDrawer = (itemName, patients = mockPatients) => {
    setActiveItemName(itemName);
    setDrawerPatients(patients);
    setExpandedPatient(patients[0]?.visitId ?? null);
    setPatientDrawerOpen(true);
  };

  const alertItems = items.filter((item) => item.isAlert);
  const successItems = items.filter((item) => !item.isAlert);
  const visibleItems =
    auditFilter === 'alert'
      ? alertItems
      : auditFilter === 'success'
        ? successItems
        : items;
  const acceptedCount = items.filter((item) => item.status === 'accepted' || item.status === 'modified').length;
  const pendingAlertCount = alertItems.filter((item) => item.status === 'pending').length;
  const averageCurrentCoef =
    items.reduce((sum, item) => sum + item.currentCoef, 0) / items.length;
  const hospitalTotalCases = departmentDiseaseBoards.reduce(
    (sum, department) => sum + department.overview.totalCases,
    0
  );
  const hospitalAvgCost = Math.round(
    departmentDiseaseBoards.reduce((sum, department) => sum + department.overview.avgCost, 0) /
      departmentDiseaseBoards.length
  );
  const hospitalBalance = departmentDiseaseBoards.reduce(
    (sum, department) => sum + department.departmentBalance,
    0
  );
  const allDiseases = departmentDiseaseBoards.flatMap((department) =>
    department.diseases.map((disease) => ({
      ...disease,
      departmentId: department.id,
      departmentName: department.departmentName,
    }))
  );
  const lossDiseases = allDiseases
    .filter((disease) => disease.balance < 0)
    .sort((a, b) => a.balance - b.balance);
  const topLossDisease = lossDiseases[0] ?? null;
  const allGroups = allDiseases.flatMap((disease) => disease.groups);
  const lowRiskGroupRate = allGroups.length
    ? ((allGroups.filter((group) => group.variance === 'good' || group.variance === 'neutral').length / allGroups.length) * 100).toFixed(2)
    : '0.00';
  const executiveMapZones = [
    { name: '神经外科', balance: 856.32, points: '58,76 143,38 264,22 258,82 202,111 106,108', tone: 'deep', departmentId: 'dept-gi' },
    { name: '心血管内科', balance: 1245.68, points: '268,22 398,18 477,42 442,102 346,118 258,82', tone: 'blue', departmentId: 'dept-gi' },
    { name: '骨科', balance: 986.45, points: '477,42 548,55 563,114 509,151 442,102', tone: 'blue', departmentId: 'dept-gi' },
    { name: '普外科', balance: -746.28, points: '66,120 182,118 200,181 117,206 68,187', tone: 'deep', departmentId: 'dept-hbs' },
    { name: '消化内科', balance: 532.14, points: '182,118 258,82 346,118 339,183 252,208 200,181', tone: 'blue', departmentId: 'dept-gi' },
    { name: '呼吸与危重症', balance: 624.35, points: '346,118 442,102 509,151 477,213 390,215 339,183', tone: 'cyan', departmentId: 'dept-gi' },
    { name: '肿瘤科', balance: -356.12, points: '509,151 563,114 625,150 600,221 525,235 477,213', tone: 'cyan', departmentId: 'dept-hbs' },
    { name: '儿科', balance: -124.35, points: '117,206 200,181 252,208 249,275 154,276 82,254', tone: 'deep', departmentId: 'dept-hbs' },
    { name: '妇产科', balance: -1245.63, points: '252,208 339,183 390,215 376,280 249,275', tone: 'blue', departmentId: 'dept-hbs' },
    { name: '药剂科', balance: 512.36, points: '390,215 477,213 525,235 487,284 376,280', tone: 'cyan', departmentId: 'dept-gi' },
    { name: '急诊科', balance: 128.45, points: '600,221 625,150 735,165 694,226 596,268 487,284 525,235', tone: 'cyan', departmentId: 'dept-gi' },
  ];
  const executiveLossZones = executiveMapZones
    .filter((zone) => zone.balance < 0)
    .sort((a, b) => a.balance - b.balance);
  const executiveProfitZones = executiveMapZones
    .filter((zone) => zone.balance > 0)
    .sort((a, b) => b.balance - a.balance);
  const executiveNeutralZones = executiveMapZones.filter((zone) => zone.balance === 0);
  const executiveTopLossZone = executiveLossZones[0];
  const executiveTopProfitZone = executiveProfitZones[0];
  const executiveDiseaseRanking = [...allDiseases]
    .sort((left, right) => right.balance - left.balance)
    .slice(0, 5);
  const executiveWarnings = [
    { level: 'A', title: '高风险病组预警', count: 23, delta: '+5 个', tone: 'rose' },
    { level: 'A', title: '亏损科室预警', count: executiveLossZones.length, delta: '持续中', tone: 'rose' },
    { level: 'B', title: '异常费用预警', count: 18, delta: '-3 条', tone: 'amber' },
    { level: 'A', title: '低效率病组预警', count: 31, delta: '+7 个', tone: 'cyan' },
  ];
  const executiveTodos = [
    { title: '病组编码审核', count: 36, action: '待处理' },
    { title: '费用异常核查', count: 18, action: '待处理' },
    { title: '科室指标确认', count: 8, action: '待处理' },
    { title: '成本数据补录', count: 12, action: '待处理' },
  ];
  const executiveCostStructure = [
    { label: '药品费用', value: 32.65, color: '#3b82f6' },
    { label: '检查费用', value: 28.34, color: '#22d3ee' },
    { label: '治疗费用', value: 18.75, color: '#34d399' },
    { label: '材料费用', value: 12.36, color: '#f59e0b' },
    { label: '其他费用', value: 7.9, color: '#fb7185' },
  ];

  const varianceRowClass = {
    good: 'bg-emerald-50/70',
    neutral: 'bg-white',
    risk: 'bg-amber-50/70',
    high: 'bg-rose-50/70',
  };

  const varianceTextClass = {
    good: 'text-emerald-900',
    neutral: 'text-slate-800',
    risk: 'text-amber-900',
    high: 'text-rose-900',
  };

  const openDepartmentDashboard = (departmentId, departmentName = null) => {
    const department =
      departmentDiseaseBoards.find((item) => item.id === departmentId) ??
      departmentDiseaseBoards[0];
    const disease = department.diseases[0];

    setSelectedDepartmentId(department.id);
    setSelectedDiseaseId(disease.id);
    setExpandedGroupId(getPriorityGroup(disease.groups)?.id ?? disease.groups[0]?.id ?? null);
    setSelectedCockpitDepartmentName(departmentName);
    setDashboardLevel('department');
  };

  const openDiseaseDashboard = (
    diseaseId = selectedDiseaseId,
    departmentId = selectedDepartmentId,
    departmentName = null
  ) => {
    const department =
      departmentDiseaseBoards.find((item) => item.id === departmentId) ??
      currentDepartment;
    const disease =
      department.diseases.find((item) => item.id === diseaseId) ??
      department.diseases[0];
    const resolvedDepartmentName =
      departmentName ??
      (department.id === selectedDepartmentId ? selectedCockpitDepartmentName : null) ??
      department.departmentName;

    setSelectedDepartmentId(department.id);
    setSelectedDiseaseId(disease.id);
    setExpandedGroupId(getPriorityGroup(disease.groups)?.id ?? disease.groups[0]?.id ?? null);
    setSelectedCockpitDepartmentName(resolvedDepartmentName);
    setDashboardLevel('disease');
  };

  const openDiseaseDashboardByName = (diseaseName, preferredDepartmentId = null) => {
    const diseaseRecord =
      allDiseases.find(
        (item) => item.name === diseaseName && item.departmentId === preferredDepartmentId
      ) ??
      allDiseases.find((item) => item.name === diseaseName);

    if (!diseaseRecord) {
      return;
    }

    openDiseaseDashboard(
      diseaseRecord.id,
      diseaseRecord.departmentId,
      diseaseRecord.departmentName
    );
  };

  const currentDepartmentDisplayName =
    selectedCockpitDepartmentName ?? currentDepartment.departmentName;
  const departmentDiseaseRanking = [...currentDepartment.diseases].sort(
    (left, right) => right.balance - left.balance
  );
  const departmentBubblePositions = [
    { x: 64, y: 22, r: 18 },
    { x: 62, y: 76, r: 16 },
    { x: 26, y: 36, r: 13 },
    { x: 78, y: 34, r: 12 },
    { x: 22, y: 76, r: 11 },
    { x: 44, y: 54, r: 12 },
  ];
  const departmentBubbleDiseases = departmentDiseaseRanking.map((disease, index) => {
    const position =
      departmentBubblePositions[index] ??
      departmentBubblePositions[departmentBubblePositions.length - 1];

    return {
      ...position,
      id: disease.id,
      departmentId: currentDepartment.id,
      departmentName: currentDepartmentDisplayName,
      name: disease.name,
      tone: disease.balance >= 0 ? 'good' : Math.abs(disease.balance) >= 1800 ? 'loss' : 'warn',
    };
  });
  const trendSeries = [
    {
      key: 'balance',
      label: '结余金额',
      color: '#60a5fa',
      stroke: 'url(#trendA)',
      points: [
        { month: '12月', x: 24, y: 78, value: '-352万' },
        { month: '1月', x: 80, y: 112, value: '-438万' },
        { month: '2月', x: 136, y: 92, value: '-366万' },
        { month: '3月', x: 192, y: 84, value: '-332万' },
        { month: '4月', x: 248, y: 66, value: '-304万' },
        { month: '5月', x: 300, y: 50, value: '-286万' },
      ],
    },
    {
      key: 'rate',
      label: '结余率',
      color: '#67e8f9',
      stroke: 'url(#trendB)',
      points: [
        { month: '12月', x: 24, y: 90, value: '-4.2%' },
        { month: '1月', x: 80, y: 118, value: '-5.1%' },
        { month: '2月', x: 136, y: 76, value: '-4.4%' },
        { month: '3月', x: 192, y: 80, value: '-3.8%' },
        { month: '4月', x: 248, y: 98, value: '-3.4%' },
        { month: '5月', x: 300, y: 72, value: '-3.1%' },
      ],
    },
  ];
  const getDiseaseRiskTier = (disease) => {
    if (disease.balance >= 0) {
      return 'low';
    }

    const varianceRate = disease.targetCost
      ? (Math.abs(disease.balance) / disease.targetCost) * 100
      : 0;

    return varianceRate >= 8 ? 'high' : 'medium';
  };
  const structureRiskMeta = {
    low: {
      label: '低风险病种',
      color: '#2563eb',
      textClass: 'text-cyan-200',
      chipClass: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/20',
      y: 72,
    },
    medium: {
      label: '中风险病种',
      color: '#f59e0b',
      textClass: 'text-amber-300',
      chipClass: 'bg-amber-500/15 text-amber-200 border-amber-400/20',
      y: 170,
    },
    high: {
      label: '高风险病种',
      color: '#ef4444',
      textClass: 'text-rose-300',
      chipClass: 'bg-rose-500/15 text-rose-200 border-rose-400/20',
      y: 266,
    },
  };
  const structureMatrixDiseases = [...allDiseases]
    .sort((left, right) => right.summary.totalCases - left.summary.totalCases)
    .map((disease, index) => {
      const tier = getDiseaseRiskTier(disease);
      const tierMeta = structureRiskMeta[tier];
      const column = index % 4;
      const row = Math.floor(index / 4);

      return {
        ...disease,
        tier,
        x: 86 + column * 118,
        y: tierMeta.y + row * 18,
        r: 10 + Math.min(Math.round(disease.summary.totalCases / 35), 8),
        color: tierMeta.color,
      };
    });
  const structureRiskBuckets = ['low', 'medium', 'high'].map((tier) => ({
    key: tier,
    ...structureRiskMeta[tier],
    diseases: allDiseases
      .filter((disease) => getDiseaseRiskTier(disease) === tier)
      .sort((left, right) => Math.abs(right.balance) - Math.abs(left.balance)),
  }));
  const analysisDetailContent = {
    trend: {
      title: '结余趋势分析',
      subtitle: '按月份查看院级结余金额与结余率变化，判断改善拐点是否稳定。',
      metrics: [
        { label: '5月结余金额', value: '-286万', tone: 'text-rose-300' },
        { label: '连续改善', value: '3个月', tone: 'text-cyan-200' },
        { label: '最低点', value: '1月 -438万', tone: 'text-amber-300' },
      ],
      rows: [
        ['12月', '-352万', '-4.2%', '亏损扩大'],
        ['1月', '-438万', '-5.1%', '低点'],
        ['2月', '-366万', '-4.4%', '开始修复'],
        ['3月', '-332万', '-3.8%', '持续改善'],
        ['4月', '-304万', '-3.4%', '接近持平'],
        ['5月', '-286万', '-3.1%', '仍需压降'],
      ],
      bullets: [
        '1月至3月结余金额持续回升，说明费用约束已经开始生效。',
        '4月至5月改善斜率放缓，提示后续需要靠病种和医疗组治理继续拉动。',
      ],
    },
    structure: {
      title: '结余结构分析',
      subtitle: '从全院病种矩阵和风险分层清单里，直接定位低、中、高风险病种。',
      metrics: [
        { label: '低风险病种', value: '1,684.32万', tone: 'text-cyan-200' },
        { label: '中风险病种', value: '654.21万', tone: 'text-amber-300' },
        { label: '高风险病种', value: '245.03万', tone: 'text-rose-300' },
      ],
      rows: [
        ['低风险病组', '1,684.32万', '65.18%', '维持路径稳定'],
        ['中风险病组', '654.21万', '25.30%', '重点压缩材料与药费'],
        ['高风险病组', '245.03万', '9.52%', '逐病种逐组专项治理'],
      ],
      bullets: [
        '当前高风险病组占比不高，但对亏损影响集中，适合做专项核查。',
        '中风险病组体量更大，是后续释放结余空间的第二主战场。',
      ],
    },
    cost: {
      title: '全院费用构成分析',
      subtitle: '驾驶舱口径，汇总全院各科室各病种的次均费用结构，不是单一病种费用。',
      metrics: [
        { label: '统计口径', value: '全院病种汇总', tone: 'text-cyan-200' },
        {
          label: '最高占比',
          value: executiveCostStructure[0]
            ? `${executiveCostStructure[0].label} ${executiveCostStructure[0].value}%`
            : '--',
          tone: 'text-rose-300',
        },
        { label: '全院次均费用', value: `¥${hospitalAvgCost.toLocaleString('zh-CN')}`, tone: 'text-amber-300' },
      ],
      rows: executiveCostStructure.map((item) => [
        item.label,
        `${item.value}%`,
        `约 ¥${Math.round((hospitalAvgCost * item.value) / 100).toLocaleString('zh-CN')}`,
        item.value >= 25 ? '优先查看' : '持续监测',
      ]),
      bullets: [
        '这里展示的是全院口径的次均费用结构，用来判断院级成本压力主要来自哪类费用。',
        '药品费用和检查费用合计占比超过 60%，是院级最值得优先穿透的两类费用。',
      ],
    },
  };

  const DepartmentCockpit = () => {
    const departmentRevenue = (currentDisease.summary.totalCases * currentDisease.summary.avgCost / 10000).toFixed(2);
    const departmentCost = (Number(departmentRevenue) + Math.abs(currentDisease.balance) / 100).toFixed(2);
    const diseaseLoss = (currentDisease.balance / 100).toFixed(2);
    const displayGroups = currentDisease.groups.length
      ? currentDisease.groups
      : [
          { id: 'fallback-a', name: '一组', cases: 36, avgLos: 7.2, avgCost: 18230, variance: 'good', patients: [] },
          { id: 'fallback-b', name: '二组', cases: 28, avgLos: 9.6, avgCost: 23840, variance: 'high', patients: [] },
          { id: 'fallback-c', name: '三组', cases: 20, avgLos: 8.1, avgCost: 21360, variance: 'risk', patients: [] },
          { id: 'fallback-d', name: '四组', cases: 15, avgLos: 6.4, avgCost: 16980, variance: 'good', patients: [] },
        ];
    const factors = [
      ['耗材', '高值耗材使用量偏高', '7.80', '高', '建立适应症规则'],
      ['药品', '抗菌药使用天数偏长', '4.10', '中', '复核用药路径'],
      ['住院日', '术前等待日偏长', '5.30', '高', '优化入院排程'],
      ['检查', '术前重复检查', '2.60', '中', '优化检查节点'],
      ['治疗', '非路径治疗项目增加', '1.90', '低', '规范治疗方案'],
    ];
    const tasks = [
      ['审核胆囊结石耗材使用规则', '李主任', '7.80', '2026-06-15', '待处理'],
      ['制定胆囊结石标准化路径模板', '张护士长', '5.30', '2026-06-20', '进行中'],
      ['建立MRCP检查适应症提示', '信息科', '2.60', '2026-06-25', '待评审'],
    ];

    return (
      <div className="department-cockpit min-h-screen min-w-[1440px] bg-[radial-gradient(circle_at_50%_-18%,rgba(13,89,173,0.22),transparent_32%),linear-gradient(180deg,#03122c,#041a3a_52%,#03142f)] pb-3 text-slate-100">
        <header className="flex h-14 items-center justify-between border-b border-cyan-500/25 bg-[#03132d]/95 px-4 shadow-[0_8px_24px_rgba(0,0,0,0.20)]">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-base font-semibold tracking-wide">
              <BrainCircuit className="h-5 w-5 text-cyan-300" />
              DIP经营管理平台
            </div>
            <button
              onClick={() => {
                setSelectedCockpitDepartmentName(null);
                setDashboardLevel('overview');
              }}
              className="flex items-center gap-1 rounded-sm border border-cyan-500/20 bg-cyan-500/5 px-3 py-1.5 text-xs text-cyan-100 transition-colors hover:bg-cyan-500/15"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              返回驾驶舱
            </button>
            <div className="ml-3 text-xl font-semibold tracking-[0.06em] text-white">
              {currentDepartmentDisplayName}经营作战室
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <label className="flex items-center gap-2 rounded-sm border border-blue-400/20 bg-blue-500/5 px-3 py-2">
              <span className="text-slate-400">数据周期：</span>
              <span>2026年5月</span>
            </label>
            <select
              value={selectedDiseaseId}
              onChange={(event) => {
                const diseaseId = event.target.value;
                const disease = currentDepartment.diseases.find((item) => item.id === diseaseId) ?? currentDepartment.diseases[0];
                setSelectedDiseaseId(diseaseId);
                setExpandedGroupId(getPriorityGroup(disease.groups)?.id ?? disease.groups[0]?.id ?? null);
              }}
              className="rounded-sm border border-blue-400/20 bg-[#061d42] px-3 py-2 text-xs text-cyan-100 outline-none"
            >
              {currentDepartment.diseases.map((disease) => (
                <option key={disease.id} value={disease.id}>{disease.name}</option>
              ))}
            </select>
            <button
              onClick={() =>
                openDiseaseDashboard(
                  selectedDiseaseId,
                  currentDepartment.id,
                  currentDepartmentDisplayName
                )
              }
              className="rounded-sm border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 font-semibold text-cyan-100 hover:bg-cyan-500/20"
            >
              进入病种详情
            </button>
            <button className="rounded-sm border border-blue-400/20 bg-blue-500/5 px-3 py-2 hover:bg-blue-500/15">导出报告</button>
            <button onClick={() => setActiveView('audit')} className="rounded-sm border border-blue-400/20 bg-blue-500/5 px-3 py-2 hover:bg-blue-500/15">生成整改任务</button>
          </div>
        </header>

        <div className="grid grid-cols-6 gap-2 px-3 py-3">
          {[
            ['DIP总收入', `¥${departmentRevenue}`, '万', '较上月 -6.35%', BrainCircuit, 'text-sky-300'],
            ['总成本', `¥${departmentCost}`, '万', '较上月 -2.18%', ClipboardCheck, 'text-sky-300'],
            ['结余金额', `${Number(diseaseLoss) >= 0 ? '+' : '-'}¥${Math.abs(Number(diseaseLoss)).toFixed(2)}`, '万', '较上月扩大12.80%', Activity, Number(diseaseLoss) >= 0 ? 'text-emerald-300' : 'text-rose-400'],
            ['亏损病种数', '8', '个', '较上月 +2个', AlertTriangle, 'text-sky-300'],
            ['高风险病例占比', '18.6%', '', '较上月 +2.7%', AlertTriangle, 'text-sky-300'],
            ['CMI值', '1.42', '', '较上月 +0.08', Activity, 'text-sky-300'],
          ].map(([title, value, unit, delta, Icon, valueClass]) => (
            <div key={title} className="flex h-[88px] items-center gap-3 rounded-sm border border-blue-400/30 bg-[linear-gradient(135deg,rgba(7,37,85,0.96),rgba(7,48,106,0.72))] px-4 shadow-[inset_0_0_18px_rgba(14,116,255,0.08)]">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-cyan-400/35 bg-[radial-gradient(circle,#1d6cc9,#092454)]">
                <Icon className="h-5 w-5 text-cyan-200" />
              </div>
              <div>
                <div className="text-xs tracking-wide text-slate-300">{title}</div>
                <div className={`cockpit-number mt-1 text-[1.42rem] font-semibold tracking-wide ${valueClass}`}>{value}<span className="ml-1 text-xs text-slate-400">{unit}</span></div>
                <div className="mt-0.5 text-[11px] text-slate-400">{delta}</div>
              </div>
            </div>
          ))}
        </div>

        <main className="grid grid-cols-[36%_23%_41%] gap-2 px-3">
          <section className="grid content-start gap-2">
            <div className="dept-panel h-[450px] p-3">
              <div className="flex items-center justify-between">
                <div className="dept-panel-title">病种波士顿矩阵</div>
                <span className="text-[11px] text-slate-400">气泡大小：结余金额　颜色：结余率</span>
              </div>
              <svg viewBox="0 0 520 350" className="mt-2 h-[342px] w-full">
                <line x1="50" x2="500" y1="174" y2="174" stroke="rgba(148,163,184,.45)" strokeDasharray="3 3" />
                <line x1="262" x2="262" y1="22" y2="314" stroke="rgba(148,163,184,.45)" strokeDasharray="3 3" />
                <text x="66" y="42" fill="#34d399" fontSize="18" fontWeight="700">潜力病种</text>
                <text x="406" y="42" fill="#a3e635" fontSize="18" fontWeight="700">优势病种</text>
                <text x="66" y="200" fill="#f59e0b" fontSize="18" fontWeight="700">下沉病种</text>
                <text x="430" y="200" fill="#fb7185" fontSize="18" fontWeight="700">竞争病种</text>
                {departmentBubbleDiseases.map((bubble) => {
                  const color = bubble.tone === 'good' ? '#34d399' : bubble.tone === 'warn' ? '#f97316' : '#ef4444';
                  return (
                    <g
                      key={bubble.name}
                      role="button"
                      tabIndex="0"
                      className="cursor-pointer outline-none"
                      onClick={() =>
                        openDiseaseDashboard(bubble.id, bubble.departmentId, bubble.departmentName)
                      }
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          openDiseaseDashboard(bubble.id, bubble.departmentId, bubble.departmentName);
                        }
                      }}
                    >
                      <title>点击进入{bubble.name}详情页</title>
                      <circle cx={50 + bubble.x * 4.25} cy={32 + bubble.y * 2.65} r={bubble.r} fill={`${color}66`} stroke={color} strokeWidth="1.5" />
                      <text x={58 + bubble.x * 4.25 + bubble.r} y={36 + bubble.y * 2.65} fill="#cbd5e1" fontSize="11">{bubble.name}</text>
                    </g>
                  );
                })}
                <line x1="50" x2="500" y1="314" y2="314" stroke="#345074" />
                <line x1="50" x2="50" y1="22" y2="314" stroke="#345074" />
                <text x="55" y="338" fill="#94a3b8" fontSize="11">低</text>
                <text x="460" y="338" fill="#94a3b8" fontSize="11">病种数（人次）</text>
                <text x="12" y="32" fill="#94a3b8" fontSize="11">高</text>
                <text x="12" y="314" fill="#94a3b8" fontSize="11">低</text>
              </svg>
              <div className="grid grid-cols-4 gap-2 border-t border-cyan-500/10 pt-2 text-[11px] text-slate-400">
                {['矩阵辅诊：锁定提升质量、缩短路径的科室', '潜力病种：重点培育，提升病例数', '竞争病种：优化治理，建立优势', '下沉病种：评价必要性，控制成本'].map((text) => <span key={text}>{text}</span>)}
              </div>
            </div>

            <div className="dept-panel h-[180px] p-3">
              <div className="dept-panel-title">医疗组经营对比</div>
              <table className="mt-2 w-full text-[11px]">
                <thead className="text-slate-400"><tr>{['医疗组', '病例数', '平均住院日', '人均费用', '结余金额', '结余率', '风险病例'].map((cell) => <th key={cell} className="py-1 text-left font-medium">{cell}</th>)}</tr></thead>
                <tbody>
                  {displayGroups.slice(0, 4).map((group, index) => {
                    const balance = group.avgCost < currentDisease.targetCost ? `+${((currentDisease.targetCost - group.avgCost) / 1000).toFixed(2)}` : `-${((group.avgCost - currentDisease.targetCost) / 1000).toFixed(2)}`;
                    const positive = !balance.startsWith('-');
                    return (
                      <tr key={group.id} className="border-t border-cyan-500/10 text-slate-200">
                        <td className="py-1.5"><button onClick={() => openPatientDrawer(`${group.name} 患者明细`, group.patients)} className="text-cyan-200 hover:text-white">{index + 1}组</button></td>
                        <td>{group.cases}</td><td>{group.avgLos}</td><td>{formatMetric(group.avgCost)}</td>
                        <td className={positive ? 'text-emerald-300' : 'text-rose-400'}>{balance}</td>
                        <td className={positive ? 'text-emerald-300' : 'text-rose-400'}>{positive ? '+8.6%' : '-15.8%'}</td>
                        <td>{index === 1 ? 11 : index + 3}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid content-start gap-2">
            <div className="dept-panel h-[450px] p-3">
              <div className="dept-panel-title">病种盈亏TOP10</div>
              <div className="mt-2 grid grid-cols-[24px_1fr_42px_52px_46px] gap-1 border-b border-cyan-500/15 pb-1 text-[10px] text-slate-400">
                <span>排名</span><span>病种名称</span><span>病例数</span><span>结余</span><span>结余率</span>
              </div>
              <div>
                {departmentDiseaseRanking.map((disease, index) => (
                  <button
                    key={disease.id}
                    onClick={() =>
                      openDiseaseDashboard(
                        disease.id,
                        currentDepartment.id,
                        currentDepartmentDisplayName
                      )
                    }
                    className="grid w-full grid-cols-[24px_1fr_42px_52px_46px] gap-1 border-b border-cyan-500/10 py-2 text-left text-[11px] hover:bg-cyan-500/5"
                  >
                    <span className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${index < 3 ? 'bg-amber-400 text-slate-900' : 'bg-slate-700 text-slate-200'}`}>{index + 1}</span>
                    <span className="truncate text-slate-200">{disease.name}</span><span>{disease.summary.totalCases}</span>
                    <span className={disease.balance >= 0 ? 'text-emerald-300' : 'text-rose-400'}>
                      {disease.balance >= 0 ? '+' : '-'}
                      {(Math.abs(disease.balance) / 100).toFixed(2)}
                    </span>
                    <span className={disease.balance >= 0 ? 'text-emerald-300' : 'text-rose-400'}>
                      {disease.targetCost
                        ? `${disease.balance >= 0 ? '+' : '-'}${(
                            (Math.abs(disease.balance) / disease.targetCost) *
                            100
                          ).toFixed(1)}%`
                        : '--'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="dept-panel h-[180px] p-3">
              <div className="dept-panel-title">医生行为分布</div>
              <svg viewBox="0 0 340 130" className="mt-2 h-[126px] w-full">
                {[0, 1, 2, 3].map((line) => <line key={line} x1="30" x2="328" y1={20 + line * 28} y2={20 + line * 28} stroke="rgba(148,163,184,.12)" />)}
                {[
                  [72, 76, '#34d399', '张医生'], [118, 56, '#a3a55f', ''], [178, 42, '#fb7185', '刘医生'], [228, 70, '#fb7185', '李医生'], [272, 34, '#f97316', ''],
                  [96, 90, '#34d399', ''], [152, 76, '#eab308', ''], [206, 54, '#fb7185', ''], [300, 80, '#ef4444', ''],
                ].map(([x, y, color, label], index) => <g key={index}><circle cx={x} cy={y} r="7" fill={`${color}bb`} stroke="#dbeafe" strokeWidth=".6" />{label ? <text x={x + 9} y={y - 7} fill="#cbd5e1" fontSize="10">{label}</text> : null}</g>)}
                <line x1="30" x2="328" y1="106" y2="106" stroke="#345074" /><line x1="30" x2="30" y1="14" y2="106" stroke="#345074" />
                <text x="136" y="126" fill="#94a3b8" fontSize="10">平均住院日（天）</text>
              </svg>
            </div>
          </section>

          <section className="grid content-start gap-2">
            <div className="dept-panel h-[310px] p-3">
              <div className="flex items-center justify-between"><div className="dept-panel-title">重点病种费用瀑布图</div><span className="text-[11px] text-slate-400">单位：万元</span></div>
              <svg viewBox="0 0 560 190" className="mt-2 h-[188px] w-full">
                <line x1="35" x2="540" y1="150" y2="150" stroke="#365477" />
                {[
                  [44, 45, 40, 105, '#2380df', 'DIP收入', '128.40'], [104, 45, 40, 33, '#d84c4c', '药品费用', '-31.25'], [164, 78, 40, 31, '#d84c4c', '耗材费用', '-28.60'],
                  [224, 109, 40, 20, '#d84c4c', '检查费用', '-17.35'], [284, 129, 40, 18, '#d84c4c', '治疗费用', '-15.80'], [344, 147, 40, 24, '#d84c4c', '床日费用', '-21.90'],
                  [404, 171, 40, 18, '#d84c4c', '其他费用', '-14.50'], [478, 169, 40, 36, '#23c4af', '结余金额', diseaseLoss],
                ].map(([x, y, width, height, color, label, value]) => (
                  <g key={label}><rect x={x} y={y} width={width} height={height} fill={color} opacity=".88" /><text x={x + 20} y={Math.max(18, y - 8)} fill="#dbeafe" textAnchor="middle" fontSize="10">{value}</text><text x={x + 20} y="184" fill="#94a3b8" textAnchor="middle" fontSize="10">{label}</text></g>
                ))}
              </svg>
              <div className="grid grid-cols-5 border border-cyan-500/10 bg-slate-950/20 text-center text-[11px]">
                {[
                  ['病例数', currentDisease.summary.totalCases], ['平均住院日', `${currentDisease.summary.avgLos}天`], ['人均费用', `¥${formatMetric(currentDisease.summary.avgCost)}`], ['结余率', '-18.2%'],
                ].map(([label, value]) => <div key={label} className="border-r border-cyan-500/10 px-2 py-2"><div className="text-slate-400">{label}</div><div className="mt-1 text-sm font-semibold text-cyan-100">{value}</div></div>)}
                <button onClick={() => openDiseaseDashboard()} className="m-2 rounded-sm bg-blue-600/50 text-cyan-100 hover:bg-blue-500/70">病种详情</button>
              </div>
            </div>

            <div className="dept-panel h-[320px] p-3">
              <div className="dept-panel-title">五径归因分析 <span className="text-[11px] font-normal text-slate-400">（对亏损金额影响Top5）</span></div>
              <table className="mt-3 w-full text-[11px]">
                <thead className="bg-blue-500/5 text-slate-400"><tr>{['归因方向', '异常项', '金额影响(万元)', '风险等级', '建议动作'].map((cell) => <th key={cell} className="px-2 py-2 text-left font-medium">{cell}</th>)}</tr></thead>
                <tbody>{factors.map(([direction, issue, amount, risk, advice]) => <tr key={direction} className="border-t border-cyan-500/10 text-slate-200"><td className="px-2 py-2">{direction}</td><td>{issue}</td><td>{amount}</td><td><span className={`rounded-sm px-2 py-0.5 ${risk === '高' ? 'bg-rose-500/25 text-rose-300' : risk === '中' ? 'bg-amber-500/25 text-amber-300' : 'bg-emerald-500/25 text-emerald-300'}`}>{risk}</span></td><td>{advice}</td></tr>)}</tbody>
              </table>
            </div>
          </section>
        </main>

        <section className="mt-2 grid grid-cols-[1.15fr_1.1fr_1.35fr_.9fr] gap-2 px-3">
          <div className="dept-panel h-[190px] p-3">
            <div className="dept-panel-title">AI归因结论 <span className="text-[11px] font-normal text-slate-400">（{currentDisease.name}）</span></div>
            <div className="mt-3 space-y-2 text-[11px] leading-relaxed text-slate-300">
              {currentDiseaseAiSuggestions.map((suggestion, index) => <div key={suggestion.title} className="flex gap-2"><span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px]">{index + 1}</span><span>{suggestion.summary}</span></div>)}
            </div>
          </div>
          <div className="dept-panel h-[190px] p-3">
            <div className="dept-panel-title">知识图谱关联</div>
            <svg viewBox="0 0 330 142" className="mt-2 h-[138px] w-full">
              {[[165,70,65,24,'胆囊结石'],[56,30,52,18,'DIP组'],[55,110,52,18,'推荐药品'],[150,20,52,18,'标准路径'],[260,28,52,18,'耗材案例'],[270,104,52,18,'医疗组'],[160,122,52,18,'必做检查']].map(([x,y,w,h,label], index) => <g key={label}>{index ? <line x1="165" y1="70" x2={x + w / 2} y2={y + h / 2} stroke="#2787e0" /> : null}<rect x={x} y={y} width={w} height={h} rx="9" fill={index ? '#073567' : '#1468bb'} stroke="#2ea8f2" /><text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" fill="#dbeafe" fontSize="10">{label}</text></g>)}
            </svg>
          </div>
          <div className="dept-panel h-[190px] p-3">
            <div className="dept-panel-title">整改任务中心</div>
            <table className="mt-3 w-full text-[10px]"><thead className="text-slate-400"><tr>{['任务名称','责任人','影响金额','截止时间','状态'].map((cell) => <th key={cell} className="pb-2 text-left font-normal">{cell}</th>)}</tr></thead><tbody>{tasks.map(([name, owner, impact, date, status]) => <tr key={name} className="border-t border-cyan-500/10 text-slate-200"><td className="py-2">{name}</td><td>{owner}</td><td>{impact}</td><td>{date}</td><td><span className="rounded-sm bg-amber-500/20 px-2 py-0.5 text-amber-300">{status}</span></td></tr>)}</tbody></table>
          </div>
          <div className="dept-panel h-[190px] p-3">
            <div className="dept-panel-title">预计改善空间</div>
            <div className="mt-3 flex items-center gap-4">
              <div className="relative h-24 w-24 shrink-0 rounded-full bg-[conic-gradient(#2dd4bf_0_42%,#0b3971_42%_100%)]"><div className="absolute inset-[15px] flex flex-col items-center justify-center rounded-full bg-[#061a3b]"><span className="text-[10px] text-slate-400">预计改善空间</span><strong className="mt-1 text-lg text-cyan-100">18.60万</strong></div></div>
              <div className="space-y-2 text-[11px]"><div className="text-rose-300">当前亏损金额　-43.40万</div><div className="text-emerald-300">可控改善金额　+18.60万</div><div className="text-rose-300">预计改善后亏损　-24.80万</div><div className="text-cyan-200">改善率　　　　42.8%</div></div>
            </div>
          </div>
        </section>
      </div>
    );
  };

  const DashboardView = () => (
    <div className="w-full">
      {dashboardLevel === 'overview' ? (
        <>
          <div className="cockpit-shell min-h-screen w-full min-w-[1440px] bg-[radial-gradient(circle_at_50%_-10%,_rgba(17,74,166,0.26),_transparent_34%),linear-gradient(180deg,#031129,#051936_46%,#05122a)] pb-4 text-white">
            <div className="h-14 border-b border-cyan-500/25 bg-[linear-gradient(90deg,rgba(4,16,43,0.98),rgba(8,31,78,0.94),rgba(4,16,43,0.98))] px-5 shadow-[0_8px_28px_rgba(0,0,0,0.28)]">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-400/60 bg-cyan-500/10 shadow-[0_0_22px_rgba(34,211,238,0.40)]">
                      <BrainCircuit className="h-5 w-5 text-cyan-300" />
                    </div>
                    <div className="text-xl font-semibold tracking-[0.06em] text-white">DIP经营管理驾驶舱</div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs tracking-wide text-slate-300">
                  <div>数据更新时间：2026-06-01 10:30</div>
                  <div className="rounded-md border border-blue-400/30 bg-blue-500/10 px-3 py-1.5 text-cyan-100">
                    全部院区
                  </div>
                  <Search className="h-4 w-4 cursor-pointer text-slate-300 hover:text-white" />
                  <Bell className="h-4 w-4 cursor-pointer text-slate-300 hover:text-white" />
                  <button
                    onClick={() => setActiveView('audit')}
                    className="rounded-lg border border-indigo-400/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-bold text-indigo-200 hover:bg-indigo-500/20"
                  >
                    进入审核中心
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-3 px-4 py-4">
              {[
                {
                  title: 'DIP总盈余',
                  value: `${hospitalBalance >= 0 ? '+' : '-'}${Math.abs(hospitalBalance).toLocaleString('zh-CN')}`,
                  unit: '万元',
                  delta: '较上月 +12.35%',
                  icon: BrainCircuit,
                },
                {
                  title: '出院人数',
                  value: hospitalTotalCases.toLocaleString('zh-CN'),
                  unit: '人',
                  delta: '较上月 +8.72%',
                  icon: Users,
                },
                {
                  title: '盈亏科室',
                  value: `${executiveProfitZones.length}/${executiveLossZones.length}`,
                  unit: '盈/亏',
                  delta: executiveTopLossZone ? `当前最大亏损：${executiveTopLossZone.name}` : '全部科室持平',
                  icon: ClipboardCheck,
                },
                {
                  title: '亏损病种数',
                  value: lossDiseases.length.toLocaleString('zh-CN'),
                  unit: '个',
                  delta: topLossDisease ? `当前最大亏损：${topLossDisease.name}` : '暂无亏损病种',
                  icon: LayoutDashboard,
                },
                {
                  title: '低风险病组占比',
                  value: `${lowRiskGroupRate}%`,
                  unit: '',
                  delta: '较上月 +2.16%',
                  icon: CheckCircle2,
                },
                {
                  title: 'CMI值',
                  value: (1.08 + averageCurrentCoef * 0.32).toFixed(4),
                  unit: '',
                  delta: '较上月 +0.08',
                  icon: Activity,
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="h-[102px] rounded-md border border-blue-400/35 bg-[linear-gradient(135deg,rgba(8,34,86,0.96),rgba(8,43,102,0.82))] px-4 py-3 shadow-[inset_0_0_22px_rgba(14,116,255,0.10),0_8px_18px_rgba(0,0,0,0.18)]"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1 flex h-11 w-11 items-center justify-center rounded-full border border-cyan-400/40 bg-[radial-gradient(circle,#1d75da,#092458)] shadow-[0_0_18px_rgba(34,211,238,0.30)]">
                      <card.icon className="h-5 w-5 text-cyan-300" />
                    </div>
                    <div>
                      <div className="text-[12px] tracking-wide text-slate-300">{card.title}</div>
                      <div className="mt-1 flex items-end gap-2">
                        <span className="cockpit-number text-[1.45rem] font-semibold tracking-wide text-cyan-200">{card.value}</span>
                        {card.unit ? <span className="pb-1 text-sm text-slate-400">{card.unit}</span> : null}
                      </div>
                      <div className="mt-1 text-xs text-cyan-200">{card.delta}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-[24%_51%_25%] gap-3 px-4">
              <div className="grid content-start gap-3">
                <div className="h-[240px] rounded-sm border border-blue-400/35 bg-[linear-gradient(180deg,rgba(7,27,68,0.96),rgba(7,20,49,0.94))] p-4 shadow-[inset_0_0_18px_rgba(14,116,255,0.08)]">
                  <div className="flex items-center justify-between">
                    <div className="cockpit-panel-title">结余趋势分析</div>
                    <div className="text-xs text-slate-400">悬停节点查看数值</div>
                  </div>
                  <div className="mt-2 rounded-sm border border-cyan-500/10 bg-slate-950/20 p-2">
                    <div className="mb-2 flex items-center gap-4 px-2 text-[11px] text-slate-300">
                      {trendSeries.map((series) => (
                        <div key={series.key} className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: series.color }}
                          />
                          <span>{series.label}</span>
                        </div>
                      ))}
                    </div>
                    <svg viewBox="0 0 320 180" className="h-full w-full">
                      <defs>
                        <linearGradient id="trendA" x1="0%" x2="100%" y1="0%" y2="0%">
                          <stop offset="0%" stopColor="#38bdf8" />
                          <stop offset="100%" stopColor="#60a5fa" />
                        </linearGradient>
                        <linearGradient id="trendB" x1="0%" x2="100%" y1="0%" y2="0%">
                          <stop offset="0%" stopColor="#22d3ee" />
                          <stop offset="100%" stopColor="#67e8f9" />
                        </linearGradient>
                      </defs>
                      {[0, 1, 2, 3].map((line) => (
                        <line
                          key={line}
                          x1="24"
                          x2="300"
                          y1={36 + line * 32}
                          y2={36 + line * 32}
                          stroke="rgba(148,163,184,0.14)"
                          strokeWidth="1"
                        />
                      ))}
                      {trendSeries.map((series) => (
                        <g key={series.key}>
                          <polyline
                            fill="none"
                            stroke={series.stroke}
                            strokeWidth="4"
                            points={series.points.map((point) => `${point.x},${point.y}`).join(' ')}
                          />
                          {series.points.map((point) => (
                            <g key={`${series.key}-${point.month}`}>
                              <circle
                                cx={point.x}
                                cy={point.y}
                                r="5.5"
                                fill={series.color}
                                stroke="#dbeafe"
                                strokeWidth="1.5"
                              />
                              <circle
                                cx={point.x}
                                cy={point.y}
                                r="12"
                                fill="transparent"
                                onMouseEnter={() =>
                                  setActiveTrendPoint({
                                    ...point,
                                    seriesLabel: series.label,
                                    color: series.color,
                                  })
                                }
                                onMouseLeave={() => setActiveTrendPoint(null)}
                              />
                            </g>
                          ))}
                        </g>
                      ))}
                      {[['12月', 24], ['1月', 80], ['2月', 136], ['3月', 192], ['4月', 248], ['5月', 300]].map(([label, x]) => (
                        <text key={label} x={x} y="168" textAnchor="middle" fill="#94a3b8" fontSize="12">
                          {label}
                        </text>
                      ))}
                      {activeTrendPoint ? (
                        <g pointerEvents="none">
                          <rect
                            x={Math.min(activeTrendPoint.x + 8, 202)}
                            y={Math.max(activeTrendPoint.y - 38, 12)}
                            width="108"
                            height="34"
                            rx="8"
                            fill="rgba(6,20,46,0.94)"
                            stroke={activeTrendPoint.color}
                            strokeWidth="1"
                          />
                          <text
                            x={Math.min(activeTrendPoint.x + 16, 210)}
                            y={Math.max(activeTrendPoint.y - 24, 26)}
                            fill="#e2e8f0"
                            fontSize="10"
                          >
                            {activeTrendPoint.month} · {activeTrendPoint.seriesLabel}
                          </text>
                          <text
                            x={Math.min(activeTrendPoint.x + 16, 210)}
                            y={Math.max(activeTrendPoint.y - 11, 39)}
                            fill="#f8fafc"
                            fontSize="11"
                            fontWeight="700"
                          >
                            {activeTrendPoint.value}
                          </text>
                        </g>
                      ) : null}
                    </svg>
                  </div>
                </div>

                <div className="h-[218px] rounded-sm border border-blue-400/35 bg-[linear-gradient(180deg,rgba(7,27,68,0.96),rgba(7,20,49,0.94))] p-4 shadow-[inset_0_0_18px_rgba(14,116,255,0.08)]">
                  <div className="flex items-center justify-between">
                    <div className="cockpit-panel-title">结余结构分析</div>
                    <button
                      onClick={() => setActiveAnalysisDetail('structure')}
                      className="rounded-md border border-cyan-400/20 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-100 hover:bg-cyan-500/20"
                    >
                      查看详情
                    </button>
                  </div>
                  <div className="mt-3 flex items-center gap-5">
                    <div
                      className="relative h-36 w-36 shrink-0 rounded-full"
                      style={{
                        background:
                          'conic-gradient(#2563eb 0 65.18%, #f59e0b 65.18% 90.48%, #ef4444 90.48% 100%)',
                      }}
                    >
                      <div className="absolute inset-[18px] flex flex-col items-center justify-center rounded-full bg-[#071632] text-center">
                        <div className="text-2xl font-bold text-cyan-300">
                          {Math.abs(hospitalBalance).toLocaleString('zh-CN')}
                        </div>
                        <div className="mt-1 text-sm text-slate-400">万元</div>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      {[
                        ['低风险病组', '1,684.32万', '65.18%', '#2563eb'],
                        ['中风险病组', '654.21万', '25.30%', '#f59e0b'],
                        ['高风险病组', '245.03万', '9.52%', '#ef4444'],
                      ].map(([label, value, rate, color]) => (
                        <div key={label} className="flex items-center gap-3">
                          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
                          <span className="min-w-[74px] text-slate-300">{label}</span>
                          <span className="text-white">{value}</span>
                          <span className="text-slate-400">({rate})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="h-[254px] rounded-sm border border-blue-400/35 bg-[linear-gradient(180deg,rgba(7,27,68,0.96),rgba(7,20,49,0.94))] p-4 shadow-[inset_0_0_18px_rgba(14,116,255,0.08)]">
                  <div className="flex items-center justify-between">
                    <div className="cockpit-panel-title">全院费用构成分析</div>
                    <button
                      onClick={() => setActiveAnalysisDetail('cost')}
                      className="rounded-md border border-cyan-400/20 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-100 hover:bg-cyan-500/20"
                    >
                      查看详情
                    </button>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">统计口径：全院各科室各病种汇总次均费用</div>
                  <div className="mt-4 flex items-center gap-5">
                    <div
                      className="relative h-36 w-36 shrink-0 rounded-full"
                      style={{
                        background: `conic-gradient(${executiveCostStructure
                          .map((item, index, arr) => {
                            const start = arr.slice(0, index).reduce((sum, current) => sum + current.value, 0);
                            const end = start + item.value;
                            return `${item.color} ${start}% ${end}%`;
                          })
                          .join(', ')})`,
                      }}
                    >
                      <div className="absolute inset-[18px] flex flex-col items-center justify-center rounded-full bg-[#071632] text-center">
                        <div className="text-2xl font-bold text-cyan-300">¥{hospitalAvgCost.toLocaleString('zh-CN')}</div>
                        <div className="mt-1 text-sm text-slate-400">全院次均费用</div>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      {executiveCostStructure.map((item) => (
                        <div key={item.label} className="flex items-center gap-3">
                          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="min-w-[88px] text-slate-300">{item.label}</span>
                          <span className="text-white">{item.value}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid content-start gap-3">
                <div className="h-[468px] rounded-sm border border-blue-400/35 bg-[linear-gradient(180deg,rgba(7,27,68,0.96),rgba(7,20,49,0.94))] p-4 shadow-[inset_0_0_18px_rgba(14,116,255,0.08)]">
                  <div className="flex items-center justify-between">
                    <div className="cockpit-panel-title">DIP结余地图（按科室）</div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-cyan-500" />结余</span>
                      <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-rose-500" />亏损</span>
                      <span>点击科室下钻</span>
                    </div>
                  </div>
                  <div className="mt-2 h-[334px]">
                    <svg viewBox="0 0 790 314" className="h-full w-full">
                      <defs>
                        <linearGradient id="zoneDeep" x1="0%" x2="100%" y1="0%" y2="100%">
                          <stop offset="0%" stopColor="#164db7" />
                          <stop offset="100%" stopColor="#0f3f9a" />
                        </linearGradient>
                        <linearGradient id="zoneBlue" x1="0%" x2="100%" y1="0%" y2="100%">
                          <stop offset="0%" stopColor="#1667cf" />
                          <stop offset="100%" stopColor="#1260b8" />
                        </linearGradient>
                        <linearGradient id="zoneCyan" x1="0%" x2="100%" y1="0%" y2="100%">
                          <stop offset="0%" stopColor="#128cca" />
                          <stop offset="100%" stopColor="#0879a9" />
                        </linearGradient>
                        <linearGradient id="zoneLoss" x1="0%" x2="100%" y1="0%" y2="100%">
                          <stop offset="0%" stopColor="#b9384f" />
                          <stop offset="58%" stopColor="#9e2747" />
                          <stop offset="100%" stopColor="#651d45" />
                        </linearGradient>
                        <filter id="mapGlow">
                          <feGaussianBlur stdDeviation="5" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                        <filter id="lossGlow">
                          <feGaussianBlur stdDeviation="6" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>
                      <path d="M45 78 L142 34 L290 14 L478 26 L554 56 L574 118 L742 160 L694 228 L596 272 L486 290 L373 286 L248 280 L150 281 L76 259 L58 205 L31 208 L50 180 L65 160 Z" fill="rgba(15,87,185,0.25)" stroke="#1da8ff" strokeWidth="3" filter="url(#mapGlow)" />
                      {executiveMapZones.map((zone) => {
                        const centerX = zone.points.split(' ').reduce((sum, point) => sum + Number(point.split(',')[0]), 0) / zone.points.split(' ').length;
                        const centerY = zone.points.split(' ').reduce((sum, point) => sum + Number(point.split(',')[1]), 0) / zone.points.split(' ').length;
                        const isLoss = zone.balance < 0;

                        return (
                          <g
                            key={zone.name}
                            role="button"
                            tabIndex="0"
                            aria-label={`进入${zone.name}科室看板`}
                            className="group cursor-pointer outline-none"
                            onClick={() => openDepartmentDashboard(zone.departmentId, zone.name)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter' || event.key === ' ') {
                                openDepartmentDashboard(zone.departmentId, zone.name);
                              }
                            }}
                          >
                            <title>点击进入{zone.name}科室看板</title>
                            <polygon
                              points={zone.points}
                              fill={isLoss ? 'url(#zoneLoss)' : zone.tone === 'deep' ? 'url(#zoneDeep)' : zone.tone === 'cyan' ? 'url(#zoneCyan)' : 'url(#zoneBlue)'}
                              stroke={isLoss ? '#fb7185' : '#1fb6ff'}
                              strokeWidth={isLoss ? '2.5' : '1.3'}
                              opacity={isLoss ? '1' : '0.86'}
                              filter={isLoss ? 'url(#lossGlow)' : undefined}
                              className="transition-all duration-200 group-hover:opacity-100 group-hover:brightness-125"
                            />
                            <text x={centerX} y={centerY - 5} textAnchor="middle" fill="#f0f9ff" fontSize="12" fontWeight="600">
                              {zone.name}
                            </text>
                            <text x={centerX} y={centerY + 14} textAnchor="middle" fill={zone.balance >= 0 ? '#bae6fd' : '#ffe4e6'} fontSize="11" fontWeight="700">
                              {zone.balance >= 0 ? '+' : ''}{zone.balance.toFixed(2)}万
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                  <div className="grid grid-cols-5 gap-0 border border-blue-400/15 bg-slate-950/20">
                    {[
                      ['盈利科室', `${executiveProfitZones.length} 个`],
                      ['持平科室', `${executiveNeutralZones.length} 个`],
                      ['亏损科室', `${executiveLossZones.length} 个`],
                      ['最大盈利科室', executiveTopProfitZone?.name ?? '--'],
                      ['最大亏损科室', executiveTopLossZone?.name ?? '--'],
                    ].map(([label, value]) => (
                      <div key={label} className="border-r border-cyan-500/10 px-3 py-2 text-center last:border-0">
                        <div className="text-[11px] text-slate-400">{label}</div>
                        <div className="mt-1 text-sm font-bold text-cyan-200">{value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="h-[257px] rounded-sm border border-blue-400/35 bg-[linear-gradient(180deg,rgba(7,27,68,0.96),rgba(7,20,49,0.94))] p-4 shadow-[inset_0_0_18px_rgba(14,116,255,0.08)]">
                  <div className="cockpit-panel-title">关键指标趋势</div>
                  <div className="mt-2 h-[203px] rounded-sm border border-cyan-500/10 bg-slate-950/20 p-2">
                    <svg viewBox="0 0 760 260" className="h-full w-full">
                      {[0, 1, 2, 3, 4].map((line) => (
                        <line
                          key={line}
                          x1="52"
                          x2="724"
                          y1={32 + line * 44}
                          y2={32 + line * 44}
                          stroke="rgba(148,163,184,0.12)"
                          strokeWidth="1"
                        />
                      ))}
                      <polyline fill="none" stroke="#3b82f6" strokeWidth="4" points="52,108 166,114 280,104 394,112 508,110 622,102 724,54" />
                      <polyline fill="none" stroke="#22d3ee" strokeWidth="4" points="52,148 166,136 280,128 394,152 508,138 622,122 724,98" />
                      <polyline fill="none" stroke="#f59e0b" strokeWidth="4" points="52,174 166,172 280,160 394,176 508,174 622,166 724,132" />
                      {['12月', '1月', '2月', '3月', '4月', '5月'].map((label, index) => (
                        <text key={label} x={52 + index * 134.4} y="244" textAnchor="middle" fill="#94a3b8" fontSize="12">
                          {label}
                        </text>
                      ))}
                    </svg>
                  </div>
                </div>
              </div>

              <div className="grid content-start gap-3">
                <div className="h-[240px] rounded-sm border border-blue-400/35 bg-[linear-gradient(180deg,rgba(7,27,68,0.96),rgba(7,20,49,0.94))] p-4 shadow-[inset_0_0_18px_rgba(14,116,255,0.08)]">
                  <div className="flex items-center justify-between">
                    <div className="cockpit-panel-title">风险预警</div>
                    <div className="text-xs text-cyan-200">查看全部</div>
                  </div>
                  <div className="mt-3 space-y-2">
                    {executiveWarnings.map((warning) => (
                      <div key={warning.title} className="flex items-center justify-between rounded-md border border-cyan-500/10 bg-slate-950/20 px-3 py-2">
                        <div className="flex items-center gap-3">
                          <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                            warning.tone === 'rose'
                              ? 'bg-rose-500/20 text-rose-300'
                              : warning.tone === 'amber'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-cyan-500/20 text-cyan-300'
                          }`}>
                            {warning.level}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white">{warning.title}</div>
                            <div className="text-xs text-slate-400">较上月 {warning.delta}</div>
                          </div>
                        </div>
                        <div className="text-xl font-bold text-cyan-300">{warning.count}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="h-[235px] rounded-sm border border-blue-400/35 bg-[linear-gradient(180deg,rgba(7,27,68,0.96),rgba(7,20,49,0.94))] p-4 shadow-[inset_0_0_18px_rgba(14,116,255,0.08)]">
                  <div className="cockpit-panel-title">TOP5 病种结余排名</div>
                  <div className="mt-3 grid grid-cols-[1fr_90px_58px] gap-2 border-b border-cyan-500/10 pb-2 text-[10px] tracking-wide text-slate-500">
                    <span>病种名称</span>
                    <span className="text-center">结余强度</span>
                    <span className="text-right">结余率</span>
                  </div>
                  <div className="mt-2 space-y-3">
                    {executiveDiseaseRanking.map((disease, index) => (
                        <button
                          key={disease.id}
                          onClick={() =>
                            openDiseaseDashboard(
                              disease.id,
                              disease.departmentId,
                              disease.departmentName
                            )
                          }
                          className="block w-full text-left"
                        >
                          <div className="grid grid-cols-[1fr_90px_58px] items-center gap-2 text-xs">
                            <span className="truncate text-slate-200">{disease.name}</span>
                            <div className="h-1.5 rounded-full bg-slate-800">
                              <div
                                className="h-1.5 rounded-full bg-[linear-gradient(90deg,#2563eb,#22d3ee)]"
                                style={{ width: `${Math.max(30, 92 - index * 12)}%` }}
                              />
                            </div>
                            <span className={`text-right font-semibold ${disease.balance >= 0 ? 'text-cyan-200' : 'text-rose-300'}`}>
                              {disease.targetCost
                                ? `${disease.balance >= 0 ? '+' : '-'}${(
                                    (Math.abs(disease.balance) / disease.targetCost) *
                                    100
                                  ).toFixed(1)}%`
                                : '--'}
                            </span>
                          </div>
                        </button>
                      ))}
                  </div>
                </div>

                <div className="h-[253px] rounded-sm border border-blue-400/35 bg-[linear-gradient(180deg,rgba(7,27,68,0.96),rgba(7,20,49,0.94))] p-4 shadow-[inset_0_0_18px_rgba(14,116,255,0.08)]">
                  <div className="flex items-center justify-between">
                    <div className="cockpit-panel-title">待办事项</div>
                    <div className="text-xs text-cyan-200">查看全部</div>
                  </div>
                  <div className="mt-3 space-y-2">
                    {executiveTodos.map((todo) => (
                      <div key={todo.title} className="flex items-center justify-between rounded-md border border-cyan-500/10 bg-slate-950/20 px-3 py-2">
                        <div>
                          <div className="text-sm font-bold text-white">{todo.title}</div>
                          <div className="text-xs text-slate-400">{todo.count} 条</div>
                        </div>
                        <button
                          onClick={() => setActiveView('audit')}
                          className="rounded-lg bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/20"
                        >
                          {todo.action}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : dashboardLevel === 'department' ? (
        <DepartmentCockpit />
      ) : (
          <div className="disease-detail-shell min-h-screen min-w-[1360px] bg-[radial-gradient(circle_at_52%_-12%,rgba(18,86,170,0.22),transparent_32%),linear-gradient(180deg,#03132e,#061b3d_44%,#eaf1f8_44%,#eef3f8)] pb-8">
          <header className="flex h-14 items-center justify-between border-b border-cyan-500/20 bg-[#03142f]/95 px-5 text-slate-100 shadow-[0_8px_22px_rgba(0,0,0,0.16)]">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-base font-semibold tracking-wide">
                <BrainCircuit className="h-5 w-5 text-cyan-300" />
                DIP经营管理平台
              </div>
              <button
                onClick={() => setDashboardLevel('department')}
                className="inline-flex items-center gap-1 rounded-sm border border-cyan-500/20 bg-cyan-500/5 px-2.5 py-1 text-[11px] text-cyan-100 transition-colors hover:bg-cyan-500/15"
              >
                <ArrowLeft className="h-3 w-3" />
                返回科室作战室
              </button>
              <div className="ml-2 text-xl font-semibold tracking-[0.04em] text-white">
                {currentDisease.name} · 病种精益透视
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-300">
              <span className="rounded-sm border border-blue-400/20 bg-blue-500/5 px-3 py-2">数据周期：2026年5月</span>
              <span className="rounded-sm border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-rose-200">
                当前状态：重点治理
              </span>
            </div>
          </header>
          <div className="mx-auto max-w-[1760px] space-y-3 px-4 py-3">
          <div className="grid grid-cols-[2.2fr_repeat(4,minmax(0,1fr))] gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
            <div className="rounded-lg bg-[#08244d] p-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold tracking-wide text-cyan-100">切换透视病种</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${currentDisease.balance > 0 ? 'bg-emerald-400/15 text-emerald-200' : 'bg-rose-400/15 text-rose-200'}`}>
                  {currentDisease.balance > 0 ? `结余 +¥${currentDisease.balance}` : `超支 ¥${Math.abs(currentDisease.balance)}`}
                </span>
              </div>
              <select
                id="disease-select"
                value={selectedDiseaseId}
                onChange={(event) => {
                  const diseaseId = event.target.value;
                  const disease =
                    currentDepartment.diseases.find((item) => item.id === diseaseId) ??
                    currentDepartment.diseases[0];
                  setSelectedDiseaseId(diseaseId);
                  setExpandedGroupId(
                    getPriorityGroup(disease.groups)?.id ?? disease.groups[0]?.id ?? null
                  );
                }}
                aria-label="切换病种"
                className="w-full rounded-md border border-cyan-400/25 bg-[#061b3b] px-3 py-2 text-xs font-medium text-cyan-50 outline-none transition-colors focus:border-cyan-300"
              >
                {currentDepartment.diseases.map((disease) => (
                  <option key={disease.id} value={disease.id}>
                    {disease.name} | {disease.drgCode}
                  </option>
                ))}
              </select>
            </div>

            <div className={`disease-metric-card rounded-lg border p-3 ${diseaseVarianceAmount > 0 ? 'border-rose-200 bg-rose-50/80' : 'border-emerald-200 bg-emerald-50/80'}`}>
              <div className={`text-xs font-medium ${diseaseVarianceAmount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {diseaseVarianceAmount > 0 ? '病种超支' : '病种结余'}
              </div>
              <div className={`mt-3 text-xl font-bold ${diseaseVarianceAmount > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                {diseaseVarianceAmount > 0 ? '+' : '-'}¥{Math.abs(diseaseVarianceAmount).toLocaleString('zh-CN')}
              </div>
              <div className={`mt-2 text-[11px] font-semibold ${diseaseVarianceAmount > 0 ? 'text-rose-500' : 'text-emerald-600'}`}>
                {diseaseVarianceAmount > 0 ? `高于定额 ${diseaseVarianceRate}%` : `低于定额 ${diseaseVarianceRate}%`}
              </div>
            </div>
            <div className="disease-metric-card rounded-lg border border-cyan-200 bg-cyan-50/70 p-3">
              <div className="text-xs font-medium text-cyan-700">DIP 目标费用</div>
              <div className="mt-3 text-xl font-bold text-cyan-800">¥{currentDisease.targetCost}</div>
              <div className="mt-2 text-[11px] text-cyan-600">当前均费 ¥{currentDisease.summary.avgCost.toLocaleString('zh-CN')}</div>
            </div>
            <div className="disease-metric-card rounded-lg border border-rose-200 bg-rose-50/70 p-3">
              <div className="text-xs font-medium text-rose-600">最高风险医疗组</div>
              <div className="mt-3 truncate text-lg font-bold text-rose-700">
                {highestRiskGroup?.name ?? '暂无'}
              </div>
              <div className="mt-2 text-[11px] text-rose-500">
                {highestRiskGroup
                  ? `均费 ¥${highestRiskGroup.avgCost.toLocaleString('zh-CN')} · 高于定额 ¥${Math.max(highestRiskGroup.avgCost - currentDisease.targetCost, 0).toLocaleString('zh-CN')}`
                  : '待补充数据'}
              </div>
            </div>
            <div className="disease-metric-card rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
              <div className="text-xs font-medium text-emerald-700">对标医疗组</div>
              <div className="mt-3 truncate text-lg font-bold text-emerald-700">
                {benchmarkGroup?.name ?? '暂无'}
              </div>
              <div className="mt-2 text-[11px] text-emerald-600">
                {benchmarkGroup
                  ? `均费 ¥${benchmarkGroup.avgCost.toLocaleString('zh-CN')} · 低于定额 ¥${Math.max(currentDisease.targetCost - benchmarkGroup.avgCost, 0).toLocaleString('zh-CN')}`
                  : '待补充数据'}
              </div>
            </div>
          </div>

          <div className="disease-table-panel overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-white px-4 py-2.5">
              <div className="flex flex-col gap-1.5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold tracking-wide text-slate-900">{currentDisease.name}</h3>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    按与定额偏差优先查看问题医疗组，再逐级下钻到医生和患者明细。
                  </p>
                </div>
                <button
                  onClick={() =>
                    openPatientDrawer(
                      `${currentDepartmentDisplayName} / ${currentDisease.name} 全部患者`,
                      currentDisease.groups.flatMap((group) => group.patients)
                    )
                  }
                  className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-slate-800"
                >
                  <Users className="h-3.5 w-3.5" />
                  查看该病种全部患者
                </button>
              </div>
            </div>
            <div className="overflow-x-auto bg-white">
              <table className="disease-analysis-table w-full min-w-[1540px] border-collapse text-left">
                <thead>
                  <tr className="bg-slate-900 text-sm font-bold text-white">
                    <th className="border-b border-slate-700 px-5 py-3">医疗组 / 医生</th>
                    <th className="border-b border-slate-700 bg-slate-800/70 px-4 py-3 text-center">病种总人次</th>
                    <th className="border-b border-slate-700 bg-amber-50 px-4 py-3 text-center text-slate-700">平均天数</th>
                    <th className="border-b border-slate-700 bg-sky-50 px-4 py-3 text-center text-slate-700">西药</th>
                    <th className="border-b border-slate-700 bg-cyan-50 px-4 py-3 text-center text-slate-700">化验</th>
                    <th className="border-b border-slate-700 bg-cyan-50 px-4 py-3 text-center text-slate-700">检查</th>
                    <th className="border-b border-slate-700 bg-orange-50 px-4 py-3 text-center text-slate-700">治疗</th>
                    <th className="border-b border-slate-700 bg-orange-50 px-4 py-3 text-center text-slate-700">手术</th>
                    <th className="border-b border-slate-700 bg-rose-50 px-4 py-3 text-center text-slate-700">材料</th>
                    <th className="border-b border-slate-700 bg-violet-50 px-4 py-3 text-center text-slate-700">床位</th>
                    <th className="border-b border-slate-700 bg-violet-50 px-4 py-3 text-center text-slate-700">护理</th>
                    <th className="border-b border-slate-700 bg-emerald-50 px-4 py-3 text-center text-slate-700">诊查费</th>
                    <th className="border-b border-slate-700 bg-slate-100 px-4 py-3 text-center text-slate-700">总费用</th>
                    <th className="border-b border-slate-700 bg-rose-50 px-4 py-3 text-center text-slate-700">偏差</th>
                    <th className="border-b border-slate-700 px-4 py-3 text-center">患者明细</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="disease-total-row bg-cyan-50/60">
                    <td className="border border-cyan-100 px-5 py-3 text-base font-bold text-cyan-700">科室总情况</td>
                    <td className="border border-cyan-100 px-4 py-3 text-center text-lg font-bold text-cyan-700">{currentDisease.summary.totalCases}</td>
                    <td className="border border-cyan-100 px-4 py-3 text-center text-lg font-bold text-cyan-700">{currentDisease.summary.avgLos}</td>
                    <td className="border border-cyan-100 bg-sky-50 px-4 py-3 text-center text-base font-bold text-sky-700">{formatMetric(summaryBreakdown.westernMedicine)}</td>
                    <td className="border border-cyan-100 bg-cyan-50 px-4 py-3 text-center text-base font-bold text-cyan-700">{formatMetric(summaryBreakdown.lab)}</td>
                    <td className="border border-cyan-100 bg-cyan-50 px-4 py-3 text-center text-base font-bold text-cyan-700">{formatMetric(summaryBreakdown.imaging)}</td>
                    <td className="border border-cyan-100 bg-amber-50 px-4 py-3 text-center text-base font-bold text-amber-700">{formatMetric(summaryBreakdown.treatment)}</td>
                    <td className="border border-cyan-100 bg-amber-50 px-4 py-3 text-center text-base font-bold text-amber-700">{formatMetric(summaryBreakdown.surgery)}</td>
                    <td className="border border-cyan-100 bg-rose-50 px-4 py-3 text-center text-base font-bold text-rose-700">{formatMetric(summaryBreakdown.material)}</td>
                    <td className="border border-cyan-100 bg-violet-50 px-4 py-3 text-center text-base font-bold text-violet-700">{formatMetric(summaryBreakdown.bed)}</td>
                    <td className="border border-cyan-100 bg-violet-50 px-4 py-3 text-center text-base font-bold text-violet-700">{formatMetric(summaryBreakdown.nursing)}</td>
                    <td className="border border-cyan-100 bg-emerald-50 px-4 py-3 text-center text-base font-bold text-emerald-700">{formatMetric(summaryBreakdown.consultation)}</td>
                    <td className="border border-cyan-100 bg-white px-4 py-3 text-center text-lg font-bold text-cyan-700">{formatMetric(currentDisease.summary.avgCost)}</td>
                    <td className={`border px-4 py-3 text-center text-sm font-bold ${diseaseVarianceAmount > 0 ? 'border-rose-100 bg-rose-50 text-rose-700' : 'border-emerald-100 bg-emerald-50 text-emerald-700'}`}>
                      {diseaseVarianceAmount > 0 ? '+' : '-'}¥{Math.abs(diseaseVarianceAmount).toLocaleString('zh-CN')}
                    </td>
                    <td className="border border-cyan-100 px-4 py-3 text-center">
                      <button
                        onClick={() =>
                          openPatientDrawer(
                            `${currentDisease.name} 科室总览患者`,
                            currentDisease.groups.flatMap((group) => group.patients)
                          )
                        }
                        className="rounded-md bg-cyan-100 px-2 py-1 text-[11px] font-bold text-cyan-700 hover:bg-cyan-200"
                      >
                        查看
                      </button>
                    </td>
                  </tr>

                  {displayGroups.map((group, index) => (
                    <React.Fragment key={group.id}>
                      {(() => {
                        const breakdown = buildCostBreakdown({
                          avgCost: group.avgCost,
                          avgMaterialCost: group.avgMaterialCost,
                          avgMedicineCost: group.avgMedicineCost,
                          avgExamCost: group.avgExamCost,
                        });
                        const groupVarianceAmount = group.avgCost - currentDisease.targetCost;
                        const isPrimaryRiskGroup = group.id === highestRiskGroup?.id;

                        return (
                      <tr
                        data-variance={group.variance}
                        data-focus={isPrimaryRiskGroup ? 'true' : 'false'}
                        className={`${varianceRowClass[group.variance]} ${varianceTextClass[group.variance]} ${index % 2 === 0 ? '' : 'bg-opacity-80'}`}
                      >
                        <td className="border border-slate-200 px-5 py-3">
                          <div>
                            <button
                              onClick={() =>
                                setExpandedGroupId(expandedGroupId === group.id ? null : group.id)
                              }
                              className="flex items-center gap-1 text-left text-sm font-bold"
                            >
                              {expandedGroupId === group.id ? (
                                <ChevronUp className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                              {group.variance === 'good' && <span>★</span>}
                              <span>{group.name}</span>
                              {isPrimaryRiskGroup && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200">
                                  <AlertTriangle className="h-3 w-3" />
                                  最高风险
                                </span>
                              )}
                            </button>
                            {isPrimaryRiskGroup && groupVarianceAmount > 0 && (
                              <div className="pl-5 pt-1 text-[10px] font-semibold text-rose-600">
                                当前均费高于病种定额 ¥{groupVarianceAmount.toLocaleString('zh-CN')}，需优先核查
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="border border-slate-200 px-4 py-3 text-center text-base font-bold">{group.cases}</td>
                        <td className="border border-slate-200 px-4 py-3 text-center text-base font-bold">{group.avgLos}</td>
                        <td className="border border-slate-200 bg-sky-50/80 px-4 py-3 text-center text-sm font-bold">{formatMetric(breakdown.westernMedicine)}</td>
                        <td className="border border-slate-200 bg-cyan-50/80 px-4 py-3 text-center text-sm font-bold">{formatMetric(breakdown.lab)}</td>
                        <td className="border border-slate-200 bg-cyan-50/80 px-4 py-3 text-center text-sm font-bold">{formatMetric(breakdown.imaging)}</td>
                        <td className="border border-slate-200 bg-amber-50/80 px-4 py-3 text-center text-sm font-bold">{formatMetric(breakdown.treatment)}</td>
                        <td className="border border-slate-200 bg-amber-50/80 px-4 py-3 text-center text-sm font-bold">{formatMetric(breakdown.surgery)}</td>
                        <td className="border border-slate-200 bg-rose-50/80 px-4 py-3 text-center text-sm font-bold">{formatMetric(breakdown.material)}</td>
                        <td className="border border-slate-200 bg-violet-50/80 px-4 py-3 text-center text-sm font-bold">{formatMetric(breakdown.bed)}</td>
                        <td className="border border-slate-200 bg-violet-50/80 px-4 py-3 text-center text-sm font-bold">{formatMetric(breakdown.nursing)}</td>
                        <td className="border border-slate-200 bg-emerald-50/80 px-4 py-3 text-center text-sm font-bold">{formatMetric(breakdown.consultation)}</td>
                        <td className="border border-slate-200 bg-white/80 px-4 py-3 text-center text-base font-bold">{formatMetric(group.avgCost)}</td>
                        <td className={`border px-4 py-3 text-center text-sm font-bold ${groupVarianceAmount > 0 ? 'border-rose-100 bg-rose-50/70 text-rose-700' : 'border-emerald-100 bg-emerald-50/70 text-emerald-700'}`}>
                          {groupVarianceAmount > 0 ? '+' : '-'}¥{Math.abs(groupVarianceAmount).toLocaleString('zh-CN')}
                        </td>
                        <td className="border border-slate-200 px-4 py-3 text-center">
                          <button
                            onClick={() => openPatientDrawer(`${group.name} 患者明细`, group.patients)}
                            className="rounded-md bg-white/80 px-2 py-1 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-100 hover:bg-white"
                          >
                            查看
                          </button>
                        </td>
                      </tr>
                        );
                      })()}

                      {expandedGroupId === group.id &&
                        group.doctors.map((doctor) => {
                          const breakdown = buildCostBreakdown({
                            avgCost: doctor.avgCost,
                            avgMaterialCost: doctor.avgMaterialCost,
                            avgMedicineCost: doctor.avgMedicineCost,
                            avgExamCost: doctor.avgExamCost,
                          });
                          const doctorVarianceAmount = doctor.avgCost - currentDisease.targetCost;

                          return (
                          <tr key={doctor.id} className="disease-doctor-row bg-slate-50 text-slate-700">
                            <td className="border border-slate-200 px-5 py-3">
                              <div className="pl-7">
                                <div className="text-sm font-bold">{doctor.name}</div>
                                <div className="mt-0.5 text-[11px] text-slate-500">{doctor.title}</div>
                              </div>
                            </td>
                            <td className="border border-slate-200 px-4 py-3 text-center font-mono text-sm font-bold">{doctor.cases}</td>
                            <td className="border border-slate-200 px-4 py-3 text-center font-mono text-sm font-bold">{doctor.avgLos}</td>
                            <td className="border border-slate-200 bg-sky-50 px-4 py-3 text-center font-mono text-xs font-bold">{formatMetric(breakdown.westernMedicine)}</td>
                            <td className="border border-slate-200 bg-cyan-50 px-4 py-3 text-center font-mono text-xs font-bold">{formatMetric(breakdown.lab)}</td>
                            <td className="border border-slate-200 bg-cyan-50 px-4 py-3 text-center font-mono text-xs font-bold">{formatMetric(breakdown.imaging)}</td>
                            <td className="border border-slate-200 bg-amber-50 px-4 py-3 text-center font-mono text-xs font-bold">{formatMetric(breakdown.treatment)}</td>
                            <td className="border border-slate-200 bg-amber-50 px-4 py-3 text-center font-mono text-xs font-bold">{formatMetric(breakdown.surgery)}</td>
                            <td className="border border-slate-200 bg-rose-50 px-4 py-3 text-center font-mono text-xs font-bold">{formatMetric(breakdown.material)}</td>
                            <td className="border border-slate-200 bg-violet-50 px-4 py-3 text-center font-mono text-xs font-bold">{formatMetric(breakdown.bed)}</td>
                            <td className="border border-slate-200 bg-violet-50 px-4 py-3 text-center font-mono text-xs font-bold">{formatMetric(breakdown.nursing)}</td>
                            <td className="border border-slate-200 bg-emerald-50 px-4 py-3 text-center font-mono text-xs font-bold">{formatMetric(breakdown.consultation)}</td>
                            <td className="border border-slate-200 bg-white px-4 py-3 text-center font-mono text-sm font-bold">{formatMetric(doctor.avgCost)}</td>
                            <td className={`border px-4 py-3 text-center font-mono text-xs font-bold ${doctorVarianceAmount > 0 ? 'border-rose-100 bg-rose-50/70 text-rose-700' : 'border-emerald-100 bg-emerald-50/70 text-emerald-700'}`}>
                              {doctorVarianceAmount > 0 ? '+' : '-'}¥{Math.abs(doctorVarianceAmount).toLocaleString('zh-CN')}
                            </td>
                            <td className="border border-slate-200 px-4 py-3 text-center">
                              <button
                                onClick={() =>
                                  openPatientDrawer(
                                    `${group.name} / ${doctor.name} 患者明细`,
                                    doctor.patients
                                  )
                                }
                                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                              >
                                查看
                              </button>
                            </td>
                          </tr>
                          );
                        })}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <div className="flex flex-col gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-indigo-600">
                  <BrainCircuit className="h-4 w-4" />
                  AI 优化建议
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  预计可优化回收 ¥{estimatedRecoverableAmount.toLocaleString('zh-CN')}，建议先核定项目系数，再下发科室规范使用约束。
                </div>
              </div>
            </div>

            <div className="mt-3 grid gap-2 xl:grid-cols-3">
              {compactAiReasons.map((suggestion) => (
                <div key={suggestion.title} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${suggestion.accent} ${suggestion.bg}`}>
                      {suggestion.category}
                    </span>
                    <span className="text-xs font-bold text-slate-800">{suggestion.title}</span>
                  </div>
                  <div className="mt-2 text-xs leading-5 text-slate-600">
                    <span className="font-semibold text-slate-700">分析：</span>
                    {suggestion.summary}
                  </div>
                  <div className="mt-1 text-xs leading-5 text-slate-600">
                    <span className="font-semibold text-slate-700">建议：</span>
                    {suggestion.items[0]}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div id="charge-ledger" className="charge-ledger-panel rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-5 py-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold tracking-wide text-slate-800">重点收费项目</h3>
                </div>
              </div>

              <div className="p-5">
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <table className="charge-ledger-table w-full border-collapse text-left">
                    <thead className="text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-semibold">收费项目</th>
                        <th className="px-4 py-3 font-semibold text-center">实际使用</th>
                        <th className="px-4 py-3 font-semibold text-center">当前系数</th>
                        <th className="px-4 py-3 font-semibold text-center">建议系数</th>
                        <th className="px-4 py-3 font-semibold text-center">风险</th>
                        <th className="px-4 py-3 font-semibold text-center">持续穿透</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentDiseaseChargeItems.map((chargeItem) => (
                        <tr key={chargeItem.id} className="align-top">
                          <td className="px-4 py-4">
                            <div className="flex items-start gap-3">
                              <span
                                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                  chargeItem.category === '耗材'
                                    ? 'border border-amber-200 bg-amber-50 text-amber-700'
                                    : chargeItem.category === '药品'
                                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                                      : 'border border-cyan-200 bg-cyan-50 text-cyan-700'
                                }`}
                              >
                                {chargeItem.category}
                              </span>
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-slate-800">{chargeItem.name}</div>
                                <div className="mt-1 text-[11px] leading-5 text-slate-500">{chargeItem.reason}</div>
                                <div className="mt-2 text-[11px] font-medium text-slate-400">
                                  均次费用 ¥{chargeItem.avgCost.toLocaleString('zh-CN')} · 覆盖病例 {chargeItem.actualCases} 例
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <div className="text-[15px] font-semibold text-slate-800">{chargeItem.currentUsageRate}</div>
                            <div className="mt-1 text-[11px] text-slate-500">基线 {chargeItem.benchmarkUsageRate}</div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <div className="font-mono text-[16px] font-semibold tracking-tight text-slate-800">
                              {chargeItem.currentCoef.toFixed(2)}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <div className="font-mono text-[16px] font-semibold tracking-tight text-indigo-700">
                              {chargeItem.suggestedCoef.toFixed(2)}
                            </div>
                            <div className="mt-1 text-[11px] text-indigo-500">
                              {chargeItem.currentCoef > chargeItem.suggestedCoef
                                ? `建议下调 ${(chargeItem.currentCoef - chargeItem.suggestedCoef).toFixed(2)}`
                                : '建议维持'}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                chargeItem.riskLevel === '高'
                                  ? 'bg-rose-50 text-rose-600'
                                  : chargeItem.riskLevel === '中'
                                    ? 'bg-amber-50 text-amber-600'
                                    : 'bg-emerald-50 text-emerald-600'
                              }`}
                            >
                              {chargeItem.riskLevel}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-col gap-1.5">
                              <button
                                onClick={() => {
                                  setActiveView('audit');
                                  setExpandedAI(chargeItem.relatedAuditItemId);
                                  setAuditFilter('alert');
                                }}
                                className="inline-flex items-center justify-center rounded-md bg-slate-900 px-2.5 py-1.5 text-[10px] font-semibold tracking-wide text-white transition-colors hover:bg-slate-800"
                              >
                                查看规则与系数依据
                              </button>
                              <button
                                onClick={() =>
                                  openPatientDrawer(
                                    `${currentDisease.name} / ${chargeItem.name} 使用病例`,
                                    chargeItem.patients
                                  )
                                }
                                className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold tracking-wide text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                              >
                                查看实际使用病例
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
          </div>
          </div>
          </div>
      )}

    </div>
  );

  const PatientDrawer = () => (
    <div
      className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-[550px] transform flex-col border-l border-slate-200 bg-slate-50 shadow-2xl transition-transform duration-300 ${patientDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}
    >
      <div className="z-10 flex items-center justify-between border-b border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800">
            <Stethoscope className="h-5 w-5 text-indigo-600" />
            患者病历全景穿透
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            当前追溯项目：<span className="font-bold text-indigo-600">{activeItemName}</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">
            共 {drawerPatients.length} 份住院病例，可逐条展开查看医嘱、检验和影像细节
          </p>
        </div>
        <button
          onClick={() => setPatientDrawerOpen(false)}
          className="rounded-full p-1.5 transition-colors hover:bg-slate-100"
        >
          <X className="h-5 w-5 text-slate-500" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {drawerPatients.map((patient) => (
          <div
            key={patient.visitId}
            className={`overflow-hidden rounded-xl border bg-white shadow-sm transition-all ${expandedPatient === patient.visitId ? 'border-indigo-400 ring-2 ring-indigo-50' : 'border-slate-200 hover:border-indigo-300'}`}
          >
            <div
              className="flex cursor-pointer items-center justify-between p-4 transition-colors hover:bg-slate-50"
              onClick={() =>
                setExpandedPatient(expandedPatient === patient.visitId ? null : patient.visitId)
              }
            >
              <div>
                <div className="mb-1 flex items-center gap-2 text-base font-bold text-slate-800">
                  {patient.name}
                  <span className="font-mono text-xs font-normal text-slate-400">{patient.visitId}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  {'group' in patient && patient.group ? (
                    <span className="rounded bg-indigo-50 px-2 py-0.5 text-indigo-600">{patient.group}</span>
                  ) : null}
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">主刀: {patient.doctor}</span>
                  <span>{patient.date}</span>
                  <span>住院: {patient.los}天</span>
                  <span>
                    费用: <span className="font-mono font-medium text-red-500">¥{patient.cost}</span>
                  </span>
                </div>
              </div>
              <div
                className={`rounded-full p-1.5 transition-colors ${expandedPatient === patient.visitId ? 'bg-indigo-100' : 'bg-slate-100'}`}
              >
                {expandedPatient === patient.visitId ? (
                  <ChevronUp className="h-4 w-4 text-indigo-600" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-500" />
                )}
              </div>
            </div>

            {expandedPatient === patient.visitId && (
              <div className="space-y-4 bg-slate-50/80 p-5 text-sm">
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
                    <span className="mb-2 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <FileText className="h-3 w-3" />
                      主要诊断与医嘱
                    </span>
                    <span className="font-medium text-indigo-700">{patient.details.mainOrder}</span>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
                    <span className="mb-2 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <Activity className="h-3 w-3" />
                      次要/伴随医嘱
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {patient.details.subOrders.map((order) => (
                        <span
                          key={order}
                          className={`rounded px-2 py-0.5 text-xs ${order.includes('*') ? 'border border-red-100 bg-red-50 font-medium text-red-600' : 'bg-slate-100 text-slate-600'}`}
                        >
                          {order}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
                  <span className="mb-2 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <Microscope className="h-3 w-3" />
                    核心影像学报告 (PACS)
                  </span>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {patient.details.imagingReports.map((report) => (
                      <li key={report} className="leading-relaxed">
                        {report}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
                  <span className="mb-2 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <FlaskConical className="h-3 w-3" />
                    关键检验报告 (LIS)
                  </span>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {patient.details.labReports.map((report) => (
                      <li
                        key={report}
                        className={`flex items-start before:mr-1.5 before:content-['•'] ${report.includes('偏高') || report.includes('异常') ? 'font-medium text-amber-600' : ''}`}
                      >
                        {report}
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`rounded-lg border p-3 shadow-sm ${patient.details.complications.includes('无') ? 'border-slate-200 bg-white' : 'border-amber-200 bg-amber-50'}`}
                >
                  <span
                    className={`mb-1 flex items-center gap-1 text-xs font-bold uppercase tracking-wider ${patient.details.complications.includes('无') ? 'text-slate-400' : 'text-amber-600'}`}
                  >
                    <AlertTriangle className="h-3 w-3" />
                    并发症与特殊记录
                  </span>
                  <span
                    className={`text-xs leading-relaxed ${patient.details.complications.includes('无') ? 'text-slate-500' : 'text-amber-800'}`}
                  >
                    {patient.details.complications}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const SmartAssistant = () => {
    if (!assistantScope) {
      return null;
    }

    return (
      <>
        {assistantOpen ? (
          <div
            className="fixed bottom-24 z-[70] flex w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.18)]"
            style={{ right: patientDrawerOpen ? '36rem' : '1.5rem' }}
          >
            <div className="flex items-start justify-between border-b border-slate-200 bg-[linear-gradient(135deg,#0f172a,#1e293b)] px-4 py-4 text-white">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <BrainCircuit className="h-4 w-4 text-cyan-300" />
                  智能问数助手
                </div>
                <div className="mt-1 text-xs text-slate-300">
                  {assistantScope === 'audit'
                    ? '规则审核中心'
                    : assistantScope === 'disease'
                      ? `${currentDisease.name} 病种详情`
                      : assistantScope === 'department'
                        ? `${currentDepartment.departmentName} 科室作战室`
                        : '全院经营总览'}
                </div>
              </div>
              <button
                onClick={() => setAssistantOpen(false)}
                className="rounded-full p-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                快速提问
              </div>
              <div className="flex flex-wrap gap-2">
                {assistantSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => submitAssistantQuestion(suggestion)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[360px] space-y-3 overflow-y-auto bg-white px-4 py-4">
              {assistantMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-3 text-sm leading-6 shadow-sm ${
                      message.role === 'user'
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                    style={{ whiteSpace: 'pre-wrap' }}
                  >
                    {message.text}
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                submitAssistantQuestion(assistantInput);
              }}
              className="border-t border-slate-200 bg-white p-3"
            >
              <div className="flex items-end gap-2">
                <div className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-indigo-300 focus-within:bg-white">
                  <textarea
                    value={assistantInput}
                    onChange={(event) => setAssistantInput(event.target.value)}
                    placeholder={
                      assistantScope === 'audit'
                        ? '例如：待处理项目还有多少？'
                        : assistantScope === 'disease'
                          ? '例如：这个病种还有多少改善空间？'
                          : assistantScope === 'department'
                            ? '例如：这个科室亏损多少？'
                            : '例如：当前最大亏损科室是哪一个？'
                    }
                    rows={2}
                    className="max-h-28 w-full resize-none border-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>
                <button
                  type="submit"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-200 transition-colors hover:bg-indigo-700"
                  title="发送问题"
                >
                  <SendHorizontal className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        ) : null}

        <button
          onClick={() => setAssistantOpen((currentState) => !currentState)}
          className="fixed bottom-6 z-[70] flex items-center gap-3 rounded-full bg-[linear-gradient(135deg,#4f46e5,#0ea5e9)] px-4 py-3 text-white shadow-[0_18px_45px_rgba(59,130,246,0.35)] transition-transform hover:-translate-y-0.5"
          style={{ right: patientDrawerOpen ? '36rem' : '1.5rem' }}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div className="text-left">
            <div className="text-sm font-semibold">智能问数</div>
            <div className="text-[11px] text-cyan-100">
              {assistantScope === 'audit'
                ? '继续查审核数据'
                : assistantScope === 'disease'
                  ? '继续查病种数据'
                  : assistantScope === 'department'
                    ? '继续查科室数据'
                    : '继续查全院数据'}
            </div>
          </div>
        </button>
      </>
    );
  };

  const AnalysisDetailModal = () => {
    if (!activeAnalysisDetail) {
      return null;
    }

    const detail = analysisDetailContent[activeAnalysisDetail];

    if (!detail) {
      return null;
    }

    if (activeAnalysisDetail === 'structure') {
      return (
        <div className="fixed inset-0 z-[60] bg-slate-950/60 px-4 py-8">
          <div className="mx-auto flex h-full max-h-[calc(100vh-64px)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-cyan-400/20 bg-[linear-gradient(180deg,#06142e,#0a1d42)] shadow-[0_24px_80px_rgba(2,12,27,0.45)]">
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-cyan-500/15 px-6 py-5 backdrop-blur supports-[backdrop-filter]:bg-[#071734]/90">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-cyan-200">
                  <FileText className="h-4 w-4" />
                  {detail.title}
                </div>
                <p className="mt-2 text-sm text-slate-300">{detail.subtitle}</p>
              </div>
              <button
                onClick={() => setActiveAnalysisDetail(null)}
                className="rounded-full border border-cyan-400/20 bg-cyan-500/10 p-2 text-cyan-100 transition-colors hover:bg-cyan-500/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="space-y-5">
              <div className="grid gap-3 md:grid-cols-3">
                {detail.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-cyan-500/10 bg-slate-950/25 px-4 py-3"
                  >
                    <div className="text-xs tracking-wide text-slate-400">{metric.label}</div>
                    <div className={`mt-2 text-xl font-bold ${metric.tone}`}>{metric.value}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-cyan-500/10 bg-slate-950/25 p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-white">病种波士顿矩阵</div>
                  <div className="text-[11px] text-slate-400">点击病种可直接进入详情</div>
                </div>
                <div className="mt-3 overflow-hidden rounded-xl border border-cyan-500/10 bg-[#07142c] p-3">
                  <svg viewBox="0 0 560 340" className="h-[320px] w-full">
                    <line x1="60" x2="528" y1="170" y2="170" stroke="rgba(148,163,184,.36)" strokeDasharray="4 4" />
                    <line x1="290" x2="290" y1="28" y2="308" stroke="rgba(148,163,184,.36)" strokeDasharray="4 4" />
                    <text x="78" y="52" fill="#67e8f9" fontSize="16" fontWeight="700">潜力病种</text>
                    <text x="392" y="52" fill="#a3e635" fontSize="16" fontWeight="700">优势病种</text>
                    <text x="78" y="194" fill="#fbbf24" fontSize="16" fontWeight="700">中风险病种</text>
                    <text x="392" y="194" fill="#fb7185" fontSize="16" fontWeight="700">高风险病种</text>
                    {structureMatrixDiseases.map((disease) => (
                      <g
                        key={`${disease.departmentId}-${disease.id}`}
                        role="button"
                        tabIndex="0"
                        className="cursor-pointer outline-none"
                        onClick={() => {
                          setActiveAnalysisDetail(null);
                          openDiseaseDashboard(
                            disease.id,
                            disease.departmentId,
                            disease.departmentName
                          );
                        }}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            setActiveAnalysisDetail(null);
                            openDiseaseDashboard(
                              disease.id,
                              disease.departmentId,
                              disease.departmentName
                            );
                          }
                        }}
                      >
                        <circle
                          cx={disease.x}
                          cy={disease.y}
                          r={disease.r}
                          fill={`${disease.color}66`}
                          stroke={disease.color}
                          strokeWidth="1.5"
                        />
                        <text x={disease.x + disease.r + 8} y={disease.y + 4} fill="#dbeafe" fontSize="11">
                          {disease.name}
                        </text>
                      </g>
                    ))}
                    <line x1="60" x2="528" y1="308" y2="308" stroke="#345074" />
                    <line x1="60" x2="60" y1="28" y2="308" stroke="#345074" />
                    <text x="62" y="328" fill="#94a3b8" fontSize="11">低</text>
                    <text x="476" y="328" fill="#94a3b8" fontSize="11">病例规模</text>
                    <text x="20" y="36" fill="#94a3b8" fontSize="11">结余</text>
                    <text x="16" y="304" fill="#94a3b8" fontSize="11">风险</text>
                  </svg>
                </div>
              </div>

              <div className="grid gap-4 xl:grid-cols-3">
                {structureRiskBuckets.map((bucket) => (
                  <div
                    key={bucket.key}
                    className="rounded-xl border border-cyan-500/10 bg-slate-950/25 p-4"
                  >
                  <div className="flex items-center justify-between">
                    <div className={`text-sm font-semibold ${bucket.textClass}`}>{bucket.label}</div>
                    <span
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${bucket.chipClass}`}
                    >
                      {bucket.diseases.length} 个病种
                    </span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {bucket.diseases.length ? (
                      bucket.diseases.map((disease) => (
                        <button
                          key={`${bucket.key}-${disease.id}`}
                          onClick={() => {
                            setActiveAnalysisDetail(null);
                            openDiseaseDashboard(
                              disease.id,
                              disease.departmentId,
                              disease.departmentName
                            );
                          }}
                          className="flex w-full items-center justify-between rounded-lg border border-cyan-500/10 bg-slate-900/30 px-3 py-2 text-left transition-colors hover:bg-slate-900/50"
                        >
                          <div>
                            <div className="text-sm font-semibold text-white">{disease.name}</div>
                            <div className="mt-0.5 text-[11px] text-slate-400">
                              {disease.departmentName} · {disease.summary.totalCases} 例
                            </div>
                          </div>
                          <div className={`text-sm font-bold ${bucket.textClass}`}>
                            {disease.balance >= 0 ? '+' : '-'}¥{Math.abs(disease.balance).toLocaleString('zh-CN')}
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="text-sm text-slate-500">暂无病种</div>
                    )}
                  </div>
                </div>
                ))}
              </div>
            </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 px-4 py-8">
        <div className="w-full max-w-5xl overflow-hidden rounded-2xl border border-cyan-400/20 bg-[linear-gradient(180deg,#06142e,#0a1d42)] shadow-[0_24px_80px_rgba(2,12,27,0.45)]">
          <div className="flex items-start justify-between border-b border-cyan-500/15 px-6 py-5">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-cyan-200">
                <FileText className="h-4 w-4" />
                {detail.title}
              </div>
              <p className="mt-2 text-sm text-slate-300">{detail.subtitle}</p>
            </div>
            <button
              onClick={() => setActiveAnalysisDetail(null)}
              className="rounded-full border border-cyan-400/20 bg-cyan-500/10 p-2 text-cyan-100 transition-colors hover:bg-cyan-500/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-5 px-6 py-5">
            <div className="grid gap-3 md:grid-cols-3">
              {detail.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl border border-cyan-500/10 bg-slate-950/25 px-4 py-3"
                >
                  <div className="text-xs tracking-wide text-slate-400">{metric.label}</div>
                  <div className={`mt-2 text-xl font-bold ${metric.tone}`}>{metric.value}</div>
                </div>
              ))}
            </div>

            <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="overflow-hidden rounded-xl border border-cyan-500/10 bg-slate-950/25">
                <div className="border-b border-cyan-500/10 px-4 py-3 text-sm font-semibold text-white">
                  详细拆解
                </div>
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-slate-900/50 text-slate-400">
                      {['维度', '数值', '占比 / 变化', '管理判断'].map((cell) => (
                        <th key={cell} className="px-4 py-3 font-medium">
                          {cell}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {detail.rows.map((row) => (
                      <tr key={row.join('-')} className="border-t border-cyan-500/10 text-slate-200">
                        {row.map((cell) => (
                          <td key={cell} className="px-4 py-3">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border border-cyan-500/10 bg-slate-950/25 px-4 py-4">
                <div className="text-sm font-semibold text-white">管理提示</div>
                <div className="mt-3 space-y-3 text-sm leading-6 text-slate-300">
                  {detail.bullets.map((bullet) => (
                    <div key={bullet} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
                      <span>{bullet}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const showDashboardCockpit = activeView === 'dashboard';

  return (
    <div className={`flex h-screen overflow-hidden font-sans ${showDashboardCockpit ? 'bg-[#06142f]' : 'bg-slate-100'}`}>
      {!showDashboardCockpit && (
      <div className="z-20 flex w-20 shrink-0 flex-col bg-slate-900 text-slate-300 shadow-xl md:w-64">
        <div className="flex h-16 items-center border-b border-slate-800 bg-slate-950 px-6 text-lg font-bold tracking-wide text-white">
          <BrainCircuit className="mr-3 text-indigo-500" />
          <span className="hidden md:inline">DIP 智管中枢</span>
        </div>
        <div className="flex-1 space-y-2 px-4 py-6">
          <button
            onClick={() => {
              setActiveView('dashboard');
              setExpandedAI(null);
              setPatientDrawerOpen(false);
            }}
            className={`flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm transition-colors md:justify-start ${
              activeView === 'dashboard'
                ? 'bg-slate-800 text-white'
                : 'hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard className="mr-3 h-4 w-4" />
            <span className="hidden md:inline">宏观盈亏大盘</span>
          </button>
          <button
            onClick={() => setActiveView('audit')}
            className={`flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-medium text-white md:justify-start ${
              activeView === 'audit'
                ? 'bg-indigo-600 shadow-lg shadow-indigo-900/50'
                : 'bg-slate-800/70 hover:bg-slate-800'
            }`}
          >
            <ClipboardCheck className="mr-3 h-4 w-4" />
            <span className="hidden md:inline">规则审核中心</span>
          </button>
        </div>
      </div>
      )}

      <div className="relative flex flex-1 flex-col overflow-hidden">
        {!showDashboardCockpit && (
        <header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm md:px-8">
          <div className="flex items-center text-xs font-semibold text-slate-700 md:text-sm">
            管理中枢 / 图谱规则管理 / 病种维度聚合审核
          </div>
          <div className="flex items-center gap-5 text-slate-400">
            <Search className="h-5 w-5 cursor-pointer transition-colors hover:text-indigo-600" />
            <Bell className="h-5 w-5 cursor-pointer transition-colors hover:text-indigo-600" />
            <div className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              审
            </div>
          </div>
        </header>
        )}

        <main className={`relative flex-1 overflow-auto ${showDashboardCockpit ? 'p-0' : 'p-4 md:p-8'}`}>
          {activeView === 'dashboard' ? (
            <DashboardView />
          ) : (
            <div className="mx-auto max-w-7xl">
            <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-indigo-50 p-2.5">
                  <SlidersHorizontal className="h-6 w-6 text-indigo-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-800">按病种聚合多维审核</h1>
                  <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    当前透视病种：
                    <span className="rounded-md border border-indigo-100 bg-indigo-50 px-2.5 py-1 font-bold text-indigo-700">
                      胆囊结石伴慢性胆囊炎 (腹腔镜下)
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <select className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm outline-none focus:border-indigo-500">
                  <option>切换其他病种 (1,240) ▾</option>
                  <option>急性阑尾炎</option>
                </select>
              </div>
            </div>

            <div className="mb-4 flex flex-col gap-3 px-2 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex flex-wrap gap-5 md:gap-8">
                <button
                  onClick={() =>
                    setAuditFilter((currentFilter) =>
                      currentFilter === 'alert' ? 'all' : 'alert'
                    )
                  }
                  className={`border-b-[3px] pb-2 text-sm font-bold transition-colors ${
                    auditFilter === 'alert'
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  需重点干预 / 偏差报警项 ({alertItems.length})
                </button>
                <button
                  onClick={() =>
                    setAuditFilter((currentFilter) =>
                      currentFilter === 'success' ? 'all' : 'success'
                    )
                  }
                  className={`border-b-[3px] pb-2 text-sm font-bold transition-colors ${
                    auditFilter === 'success'
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  常规 / 路径相符项目 ({successItems.length})
                </button>
              </div>
              {auditFilter === 'success' && (
                <button
                  onClick={handleBatchAcceptNormal}
                  className="flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2 text-sm font-bold text-white shadow-md shadow-emerald-200 transition-all hover:bg-emerald-600"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  一键审核通过 {successItems.length} 项常规项
                </button>
              )}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-[1160px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <th className="w-20 px-6 py-4 font-semibold">大类</th>
                    <th className="w-1/4 px-6 py-4 font-semibold">核心管控项目名称</th>
                    <th className="w-[22%] px-6 py-4 font-semibold">对应医嘱</th>
                    <th className="w-28 px-6 py-4 text-center font-semibold">历史执行基线</th>
                    <th className="w-28 px-6 py-4 text-center font-semibold">上期核定系数</th>
                    <th className="w-36 bg-indigo-50/50 px-6 py-4 text-center font-semibold">多模态AI推荐</th>
                    <th className="px-6 py-4 text-center font-semibold">审核操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleItems.map((item) => (
                    <React.Fragment key={item.id}>
                      <tr
                        className={`group transition-colors ${item.status !== 'pending' ? 'bg-slate-50 opacity-60' : item.isAlert ? 'bg-red-50/20 hover:bg-red-50/50' : 'hover:bg-slate-50'}`}
                      >
                        <td className="px-6 py-4">
                          <span
                            className={`rounded px-2.5 py-1 text-[11px] font-bold ${item.category === '耗材' ? 'border border-amber-200 bg-amber-100 text-amber-700' : item.category === '药品' ? 'border border-emerald-200 bg-emerald-100 text-emerald-700' : 'border border-blue-200 bg-blue-100 text-blue-700'}`}
                          >
                            {item.category}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                            {item.name}
                            {item.isAlert && item.status === 'pending' && (
                              <AlertTriangle className="h-4 w-4 animate-pulse text-red-500" />
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm leading-6 text-slate-600">
                            {item.orders?.length ? (
                              item.orders.map((order) => order.name).join('、')
                            ) : (
                              <span className="text-slate-400">暂无底层医嘱明细</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <span className="font-mono text-slate-700">{item.historyRate}</span>
                            <button
                              onClick={() => openPatientDrawer(item.name)}
                              className="flex items-center gap-1 rounded-md border border-indigo-100 bg-indigo-50 p-1.5 text-indigo-600 shadow-sm transition-colors hover:bg-indigo-100"
                              title="穿透查看本月患者明细"
                            >
                              <Users className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center font-mono text-slate-500">
                          {item.currentCoef.toFixed(2)}
                        </td>
                        <td className="bg-indigo-50/30 px-6 py-4 text-center">
                          {item.isAlert ? (
                            <button
                              onClick={() => setExpandedAI(expandedAI === item.id ? null : item.id)}
                              className={`inline-flex w-24 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono font-bold shadow-sm transition-colors ${expandedAI === item.id ? 'border-indigo-700 bg-indigo-600 text-white' : 'border-red-200 bg-red-100 text-red-600 hover:bg-red-200'}`}
                              title="点击展开 AI 深度推演逻辑与收费明细"
                            >
                              {item.aiCoef.toFixed(2)}
                              {expandedAI === item.id ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </button>
                          ) : (
                            <span className="font-mono font-medium text-slate-700">
                              {item.aiCoef.toFixed(2)}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {item.status === 'pending' ? (
                            <div className="flex items-center justify-center gap-2">
                              {item.isAlert ? (
                                <button
                                  onClick={() => setExpandedAI(item.id)}
                                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-200 transition-all hover:bg-indigo-700"
                                >
                                  四维查证
                                </button>
                              ) : (
                                <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-400">
                                  常规项验证通过
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="flex justify-center">
                              <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                            </div>
                          )}
                        </td>
                      </tr>

                      {expandedAI === item.id && item.aiReasoning && (
                        <tr>
                          <td colSpan="6" className="border-b-2 border-indigo-200 bg-slate-100/50 p-0 shadow-inner">
                            <div className="flex gap-6 p-6">
                              <div className="flex h-full w-[45%] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-4">
                                  <h4 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                                    <Activity className="h-4 w-4 text-indigo-600" />
                                    包含的底层收费项目明细
                                  </h4>
                                  <span className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-400">
                                    统计周期: 本月
                                  </span>
                                </div>
                                <div className="flex-1 overflow-x-auto">
                                  <table className="w-full whitespace-nowrap text-left text-xs">
                                    <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
                                      <tr>
                                        <th className="px-5 py-3 font-semibold uppercase tracking-wider">收费医嘱名称</th>
                                        <th className="px-4 py-3 text-center font-semibold uppercase tracking-wider">单位</th>
                                        <th className="px-4 py-3 text-right font-semibold uppercase tracking-wider">单价</th>
                                        <th className="px-4 py-3 text-right font-semibold uppercase tracking-wider">使用人次</th>
                                        <th className="px-5 py-3 text-right font-semibold uppercase tracking-wider">使用数量</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                      {item.orders?.map((order) => (
                                        <tr key={order.name} className="transition-colors hover:bg-indigo-50/30">
                                          <td className="px-5 py-4 font-bold text-slate-700">{order.name}</td>
                                          <td className="bg-slate-50/50 px-4 py-4 text-center text-slate-500">
                                            {order.unit}
                                          </td>
                                          <td className="px-4 py-4 text-right font-mono text-slate-500">¥{order.price}</td>
                                          <td className="px-4 py-4 text-right font-mono font-bold text-slate-800">
                                            {order.users}
                                          </td>
                                          <td className="px-5 py-4 text-right font-mono font-bold text-indigo-600">
                                            {order.count}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>

                              <div className="flex w-[55%] flex-col gap-4">
                                <div className="rounded-xl border border-slate-700 bg-slate-800 p-5 text-slate-300 shadow-lg">
                                  <div className="mb-4 flex items-center justify-between border-b border-slate-700 pb-3">
                                    <h4 className="flex items-center gap-2 text-sm font-bold text-indigo-300">
                                      <BrainCircuit className="h-5 w-5" />
                                      四维 AI 推演依据与知识索引
                                    </h4>
                                    <span className="rounded border border-slate-600 bg-slate-900 px-2 py-1 font-mono text-[10px] text-slate-400">
                                      Source: {item.aiReasoning.source === 'neo4j' ? 'Neo4j' : 'Mock'}
                                    </span>
                                  </div>

                                  <div className="mb-4 rounded-lg border border-fuchsia-700/30 bg-fuchsia-900/20 p-3 text-[13px] leading-relaxed text-fuchsia-100">
                                    <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-fuchsia-300">
                                      计算公式 / 规则结论
                                    </span>
                                    {item.aiReasoning.formula}
                                  </div>

                                  <div className="space-y-4 text-[13px] leading-relaxed">
                                    <div className="flex items-start gap-3 rounded-lg border border-slate-700/50 bg-slate-700/20 p-2.5">
                                      <div className="mt-0.5 shrink-0 rounded border border-slate-600 bg-slate-700 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-300 shadow-sm">
                                        权重 10%
                                      </div>
                                      <div>
                                        <span className="mb-1 flex items-center gap-1 font-bold text-white">
                                          <Activity className="h-3 w-3 text-slate-400" />
                                          历史事实基线：
                                        </span>
                                        {item.aiReasoning.historyDoc}
                                      </div>
                                    </div>
                                    <div className="flex items-start gap-3 rounded-lg border border-indigo-800/30 bg-indigo-900/20 p-2.5">
                                      <div className="mt-0.5 shrink-0 rounded border border-indigo-700 bg-indigo-900 px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-300 shadow-sm">
                                        权重 40%
                                      </div>
                                      <div>
                                        <span className="mb-1 flex items-center gap-1 font-bold text-white">
                                          <BookOpen className="h-3 w-3 text-indigo-400" />
                                          临床指南与专家共识：
                                        </span>
                                        {item.aiReasoning.guidelineDoc}
                                      </div>
                                    </div>
                                    <div className="flex items-start gap-3 rounded-lg border border-emerald-800/30 bg-emerald-900/20 p-2.5">
                                      <div className="mt-0.5 shrink-0 rounded border border-emerald-700 bg-emerald-900 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300 shadow-sm">
                                        权重 30%
                                      </div>
                                      <div>
                                        <span className="mb-1 flex items-center gap-1 font-bold text-white">
                                          <Users className="h-3 w-3 text-emerald-400" />
                                          本院患者画像偏差：
                                        </span>
                                        {item.aiReasoning.personaDoc}
                                      </div>
                                    </div>
                                    <div className="flex items-start gap-3 rounded-lg border border-amber-800/30 bg-amber-900/20 p-2.5">
                                      <div className="mt-0.5 shrink-0 rounded border border-amber-700 bg-amber-900 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300 shadow-sm">
                                        权重 20%
                                      </div>
                                      <div>
                                        <span className="mb-1 flex items-center gap-1 font-bold text-white">
                                          <AlertTriangle className="h-3 w-3 text-amber-400" />
                                          DIP 财务模型干预：
                                        </span>
                                        {item.aiReasoning.financeDoc}
                                      </div>
                                    </div>
                                  </div>

                                  {item.aiReasoning.graphStats ? (
                                    <div className="mt-5 grid gap-3 rounded-lg border border-cyan-800/30 bg-cyan-950/20 p-3 text-[12px] text-cyan-50 md:grid-cols-3">
                                      <div>
                                        <div className="text-[10px] uppercase tracking-wide text-cyan-300">
                                          Rule Nodes
                                        </div>
                                        <div className="mt-1 text-lg font-bold">
                                          {item.aiReasoning.graphStats.ruleCount}
                                        </div>
                                      </div>
                                      <div>
                                        <div className="text-[10px] uppercase tracking-wide text-cyan-300">
                                          Documents
                                        </div>
                                        <div className="mt-1 text-lg font-bold">
                                          {item.aiReasoning.graphStats.documentCount}
                                        </div>
                                      </div>
                                      <div>
                                        <div className="text-[10px] uppercase tracking-wide text-cyan-300">
                                          Related Entities
                                        </div>
                                        <div className="mt-1 text-lg font-bold">
                                          {item.aiReasoning.graphStats.entityCount}
                                        </div>
                                      </div>
                                    </div>
                                  ) : null}

                                  <div className="mt-5 flex flex-wrap gap-2.5 border-t border-slate-700/80 pt-4">
                                    {item.aiReasoning.links.map((link) => (
                                      <a
                                        key={link.title}
                                        href="#"
                                        onClick={(event) => event.preventDefault()}
                                        className="inline-flex items-center rounded-md border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-[11px] font-medium text-indigo-200 transition-colors hover:bg-indigo-500/30"
                                      >
                                        {link.title}
                                        <ExternalLink className="ml-1.5 h-3 w-3 opacity-70" />
                                      </a>
                                    ))}
                                  </div>
                                </div>

                                <form
                                  className="flex items-end justify-between gap-6 rounded-xl border border-indigo-200 bg-white p-5 shadow-md"
                                  onSubmit={(event) => {
                                    event.preventDefault();
                                    const formData = new FormData(event.currentTarget);
                                    handleAction(item.id, 'modified', formData.get('coef'));
                                  }}
                                >
                                  <div className="flex-1">
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-700">
                                      结合上述临床证据，最终核定系数
                                    </label>
                                    <div className="flex items-center gap-3">
                                      <div className="flex flex-col items-center rounded border border-slate-200 bg-slate-50 px-3 py-1.5">
                                        <span className="text-[10px] font-bold uppercase text-slate-400">当前执行</span>
                                        <span className="font-mono text-sm font-medium text-slate-500 line-through decoration-red-400">
                                          {item.currentCoef.toFixed(2)}
                                        </span>
                                      </div>
                                      <ArrowLeft className="h-5 w-5 rotate-180 text-slate-300" />
                                      <div className="relative w-36">
                                        <input
                                          type="number"
                                          name="coef"
                                          step="0.01"
                                          defaultValue={item.aiCoef}
                                          className="w-full rounded-lg border-2 border-indigo-300 bg-indigo-50 px-4 py-3 font-mono text-lg font-bold text-indigo-700 shadow-sm outline-none transition-all focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex gap-3">
                                    <button
                                      type="button"
                                      onClick={() => handleAction(item.id, 'rejected')}
                                      className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-600 shadow-sm transition-colors hover:border-slate-400 hover:bg-slate-50"
                                    >
                                      驳回
                                    </button>
                                    <button
                                      type="submit"
                                      className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-200 transition-colors hover:bg-indigo-700"
                                    >
                                      确认签署并更新图谱
                                    </button>
                                  </div>
                                </form>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          )}
        </main>

        <PatientDrawer />
        <SmartAssistant />
        <AnalysisDetailModal />
      </div>
    </div>
  );
}
