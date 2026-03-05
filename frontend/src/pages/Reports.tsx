import React, { useEffect, useState, useRef } from 'react';
import { Typography, Select, Button, message, Spin } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import axios from 'axios';
// @ts-ignore
import html2pdf from 'html2pdf.js';

const { Title, Paragraph } = Typography;
const { Option } = Select;

interface Experiment {
    id: number;
    drug_name: string;
    organoid_type: string;
    concentration: number;
    start_time: string;
}

const Reports: React.FC = () => {
    const [experiments, setExperiments] = useState<Experiment[]>([]);
    const [selectedExpId, setSelectedExpId] = useState<number | undefined>();
    const [loading, setLoading] = useState(false);

    // Data structures for report
    const [expDetails, setExpDetails] = useState<Experiment | null>(null);
    const [analysis, setAnalysis] = useState<any>(null);

    const reportRef = useRef<HTMLDivElement>(null);

    const fetchExperiments = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/experiments', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setExperiments(res.data);
            if (res.data.length > 0) {
                setSelectedExpId(res.data[0].id);
            }
        } catch (error) {
            console.error('Failed to fetch experiments', error);
            message.error('无法加载实验列表');
        }
    };

    const fetchReportData = async (expId: number) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const expSelect = experiments.find(e => e.id === expId);
            setExpDetails(expSelect || null);

            // Fetch toxicity analysis
            const ic50Res = await axios.get(`/api/toxicity-analysis/ic50?experiment_id=${expId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const ec50Res = await axios.get(`/api/toxicity-analysis/ec50?experiment_id=${expId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const indexRes = await axios.get(`/api/toxicity-analysis/index?experiment_id=${expId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setAnalysis({
                ic50_value: ic50Res.data?.ic50_value || ic50Res.data?.ic50,
                ec50_value: ec50Res.data?.ec50_value || ec50Res.data?.ec50,
                toxicity_index: indexRes.data?.toxicity_index
            });

        } catch (error) {
            console.error('Failed to fetch report data', error);
            // Ignore 404s if data not calculated yet
            setAnalysis(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExperiments();
    }, []);

    useEffect(() => {
        if (selectedExpId) {
            fetchReportData(selectedExpId);
        }
    }, [selectedExpId, experiments]);

    const handleDownloadPdf = () => {
        const element = reportRef.current;
        if (!element) return;

        const opt = {
            margin: 1,
            filename: `Experiment_Report_${selectedExpId}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };

        html2pdf().from(element).set(opt).save();
    };

    return (
        <div>
            <Title level={4}>报告生成模块</Title>
            <div style={{ marginBottom: 16 }}>
                请选择要生成报告的实验：
                <Select
                    style={{ width: 300, marginLeft: 8 }}
                    value={selectedExpId}
                    onChange={(val) => setSelectedExpId(val)}
                >
                    {experiments.map(exp => (
                        <Option key={exp.id} value={exp.id}>
                            [{exp.id}] {exp.drug_name} - {exp.organoid_type}
                        </Option>
                    ))}
                </Select>
                <Button
                    type="primary"
                    icon={<DownloadOutlined />}
                    onClick={handleDownloadPdf}
                    style={{ marginLeft: 16 }}
                    disabled={!selectedExpId || loading}
                >
                    下载 PDF 报告
                </Button>
            </div>

            {loading ? <Spin /> : (
                <div style={{ background: '#f0f2f5', padding: 24, borderRadius: 8 }}>
                    {/* The Report Document Container */}
                    <div ref={reportRef} style={{ background: '#fff', padding: 40, minHeight: 800 }}>
                        <Typography>
                            <Title level={2} style={{ textAlign: 'center', marginBottom: 40 }}>活细胞毒性评价分析报告</Title>

                            <Title level={4}>一、 实验基本信息</Title>
                            {expDetails ? (
                                <ul>
                                    <li><strong>实验 ID:</strong> {expDetails.id}</li>
                                    <li><strong>药物名称:</strong> {expDetails.drug_name}</li>
                                    <li><strong>类器官类型:</strong> {expDetails.organoid_type}</li>
                                    <li><strong>浓度设置:</strong> {expDetails.concentration}</li>
                                    <li><strong>开始时间:</strong> {new Date(expDetails.start_time).toLocaleString()}</li>
                                </ul>
                            ) : (
                                <Paragraph>暂无实验信息</Paragraph>
                            )}

                            <Title level={4} style={{ marginTop: 32 }}>二、 毒理分析结果</Title>
                            {analysis ? (
                                <ul>
                                    <li><strong>IC50 (半数抑制浓度):</strong> {analysis.ic50_value || '未计算'}</li>
                                    <li><strong>EC50 (半数有效浓度):</strong> {analysis.ec50_value || '未计算'}</li>
                                    <li><strong>系统评定综合毒性指数:</strong> {analysis.toxicity_index || '暂无'}</li>
                                </ul>
                            ) : (
                                <Paragraph>暂无毒理分析结果数据，可能是实验尚未完成或未提交分析计算。</Paragraph>
                            )}

                            <div style={{ marginTop: 40, borderTop: '1px solid #d9d9d9', paddingTop: 24, textAlign: 'right' }}>
                                <Paragraph type="secondary">报告生成时间: {new Date().toLocaleString()}</Paragraph>
                                <Paragraph type="secondary">Generated by 活细胞成像类器官药物毒性实时评价系统</Paragraph>
                            </div>
                        </Typography>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Reports;
