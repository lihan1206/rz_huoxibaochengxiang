import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Button, Row, Col, Statistic, Alert, Spin } from 'antd';
import { ArrowLeftOutlined, WarningOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { io } from 'socket.io-client';
import ReactECharts from 'echarts-for-react';
import api from '../utils/api';


const ExperimentDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [experiment, setExperiment] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [analysis, setAnalysis] = useState<any>(null);
    const [toxicityData, setToxicityData] = useState<any[]>([]);

    useEffect(() => {
        fetchData();

        // Mocking socket io connection for real-time updates
        const socket = io('/', { path: '/socket.io/' });
        socket.emit('join_experiment', id);

        return () => { socket.disconnect(); };
    }, [id]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const expRes = await api.get(`/experiments/${id}`);
            setExperiment(expRes as any);

            const [analysisRes, toxDataRes] = await Promise.all([
                api.get(`/analysis/result/${id}`).catch(() => null),
                api.get(`/analysis/data?experiment_id=${id}`).catch(() => [])
            ]);

            setAnalysis(analysisRes);
            setToxicityData(toxDataRes as any);
        } catch (error) {
        } finally {
            setLoading(false);
        }
    };

    const handleCalcIC50 = async () => {
        try {
            await api.post('/analysis/ic50', { experiment_id: id });
            fetchData();
        } catch (error) { }
    };

    if (loading) return <div style={{ textAlign: 'center', padding: 50 }}><Spin size="large" /></div>;
    if (!experiment) return <Alert message="实验不存在" type="error" />;

    const chartOptions = {
        title: { text: '细胞存活率曲线' },
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: toxicityData.map(d => `${d.time_point_hours}h`), name: '时间(小时)' },
        yAxis: { type: 'value', name: '存活率 (%)', min: 0, max: 100 },
        series: [{ data: toxicityData.map(d => d.survival_rate), type: 'line', smooth: true, name: '存活率' }]
    };

    return (
        <div>
            <div style={{ marginBottom: 16 }}>
                <Button type="link" icon={<ArrowLeftOutlined />} onClick={() => navigate('/experiments')}>返回实验列表</Button>
            </div>

            <Row gutter={[16, 16]}>
                <Col span={24}>
                    <Card title="实验详情" bordered={false} extra={<span style={{ color: experiment.status === '进行中' ? 'blue' : '#333' }}>{experiment.status}</span>}>
                        <Descriptions column={{ xxl: 4, xl: 3, lg: 3, md: 3, sm: 2, xs: 1 }}>
                            <Descriptions.Item label="药物名称">{experiment.drug_name}</Descriptions.Item>
                            <Descriptions.Item label="浓度">{experiment.concentration} {experiment.concentration_unit}</Descriptions.Item>
                            <Descriptions.Item label="类器官类型">{experiment.organoid_type}</Descriptions.Item>
                            <Descriptions.Item label="启动时间">{experiment.start_time ? dayjs(experiment.start_time).format('YYYY-MM-DD HH:mm:ss') : '-'}</Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>

                <Col xs={24} md={12}>
                    <Card title="毒性数据概览" bordered={false} extra={<Button type="primary" onClick={handleCalcIC50}>计算 IC50</Button>}>
                        {analysis ? (
                            <Row gutter={16}>
                                <Col span={8}><Statistic title="IC50 值" value={analysis.ic50_value} suffix="μM" /></Col>
                                <Col span={8}><Statistic title="EC50 值" value={analysis.ec50_value} suffix="μM" /></Col>
                                <Col span={8}>
                                    <Statistic
                                        title="毒性风险评估"
                                        value={analysis.toxicity_index}
                                        valueStyle={{ color: analysis.toxicity_index === 'High' ? '#cf1322' : '#3f8600' }}
                                        prefix={analysis.toxicity_index === 'High' && <WarningOutlined />}
                                    />
                                </Col>
                            </Row>
                        ) : (
                            <Alert message="暂无毒性分析结果" description="请先录入或产生时间点数据后计算。" type="info" showIcon />
                        )}
                    </Card>
                </Col>

                <Col xs={24} md={12}>
                    <Card title="实时存活率监控" bordered={false}>
                        {toxicityData.length > 0 ? (
                            <ReactECharts option={chartOptions} style={{ height: 250 }} />
                        ) : (
                            <div style={{ textAlign: 'center', color: '#999', padding: '50px 0' }}>暂无时间点数据</div>
                        )}
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default ExperimentDetail;
