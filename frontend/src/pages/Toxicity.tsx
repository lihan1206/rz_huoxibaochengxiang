import React, { useEffect, useState } from 'react';
import { Typography, Table, Select, message, Spin, Card, Row, Col } from 'antd';
import axios from 'axios';
import ReactECharts from 'echarts-for-react';

const { Title, Text } = Typography;
const { Option } = Select;

interface Experiment {
    id: number;
    drug_name: string;
    organoid_type: string;
}

interface ToxicityData {
    id: number;
    time_point_hours: string;
    survival_rate: string;
    apoptosis_rate: string;
}

interface ToxicityAnalysis {
    ic50_value: string | null;
    ec50_value: string | null;
    toxicity_index: string | null;
}

const Toxicity: React.FC = () => {
    const [experiments, setExperiments] = useState<Experiment[]>([]);
    const [selectedExpId, setSelectedExpId] = useState<number | undefined>();
    const [loading, setLoading] = useState(false);

    const [data, setData] = useState<ToxicityData[]>([]);
    const [analysis, setAnalysis] = useState<ToxicityAnalysis | null>(null);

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

    const fetchToxicityDetails = async (expId: number) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            // Fetch toxicity Data
            const dataRes = await axios.get(`/api/toxicity-data?experiment_id=${expId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setData(dataRes.data);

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
                ic50_value: ic50Res.data.ic50_value,
                ec50_value: ec50Res.data.ec50_value,
                toxicity_index: indexRes.data.toxicity_index
            });

        } catch (error) {
            console.error('Failed to fetch toxicity details', error);
            message.error('无法获取毒性分析结果');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExperiments();
    }, []);

    useEffect(() => {
        if (selectedExpId) {
            fetchToxicityDetails(selectedExpId);
        }
    }, [selectedExpId]);

    const getChartOption = () => {
        if (!data || data.length === 0) return {};

        const sortedData = [...data].sort((a, b) => Number(a.time_point_hours) - Number(b.time_point_hours));
        const timePoints = sortedData.map(d => d.time_point_hours);
        const survivalRates = sortedData.map(d => Number(d.survival_rate));
        const apoptosisRates = sortedData.map(d => Number(d.apoptosis_rate));

        return {
            title: { text: '细胞存活率与凋亡率随时间变化' },
            tooltip: { trigger: 'axis' },
            legend: { data: ['存活率 (%)', '凋亡率 (%)'] },
            xAxis: {
                type: 'category',
                name: '时间 (h)',
                data: timePoints
            },
            yAxis: {
                type: 'value',
                name: '百分比 (%)',
                max: 100,
                min: 0
            },
            series: [
                {
                    name: '存活率 (%)',
                    type: 'line',
                    smooth: true,
                    data: survivalRates,
                    itemStyle: { color: '#52c41a' }
                },
                {
                    name: '凋亡率 (%)',
                    type: 'line',
                    smooth: true,
                    data: apoptosisRates,
                    itemStyle: { color: '#ff4d4f' }
                }
            ]
        };
    };

    const columns = [
        { title: '时间点(h)', dataIndex: 'time_point_hours', key: 'time_point_hours' },
        { title: '存活率(%)', dataIndex: 'survival_rate', key: 'survival_rate' },
        { title: '凋亡率(%)', dataIndex: 'apoptosis_rate', key: 'apoptosis_rate' }
    ];

    return (
        <div>
            <Title level={4}>毒性评估分析</Title>
            <div style={{ marginBottom: 16 }}>
                请选择实验：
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
            </div>

            {loading ? <Spin /> : (
                <Row gutter={[16, 16]}>
                    <Col span={16}>
                        <Card title="剂量-反应曲线（细胞活性数据）">
                            {data.length > 0 ? (
                                <ReactECharts option={getChartOption()} style={{ height: 400 }} />
                            ) : (
                                <Text type="secondary">暂无数据</Text>
                            )}
                        </Card>
                    </Col>
                    <Col span={8}>
                        <Card title="毒性指标结果" style={{ marginBottom: 16 }}>
                            {analysis ? (
                                <div>
                                    <p><strong>IC50:</strong> {analysis.ic50_value ?? '未计算'}</p>
                                    <p><strong>EC50:</strong> {analysis.ec50_value ?? '未计算'}</p>
                                    <p><strong>综合毒性指数:</strong> {analysis.toxicity_index ?? '未定'}</p>
                                </div>
                            ) : (
                                <Text type="secondary">暂无指标数据</Text>
                            )}
                        </Card>
                        <Card title="详细数据表">
                            <Table
                                dataSource={data}
                                columns={columns}
                                rowKey="id"
                                pagination={{ pageSize: 5 }}
                                size="small"
                            />
                        </Card>
                    </Col>
                </Row>
            )}
        </div>
    );
};

export default Toxicity;
