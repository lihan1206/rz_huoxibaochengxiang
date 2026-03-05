import React, { useEffect, useState } from 'react';
import { Typography, Select, Card, Spin, message, Row, Col, Empty } from 'antd';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';
import ReactECharts from 'echarts-for-react';

const { Title } = Typography;
const { Option } = Select;

interface Experiment {
    id: number;
    drug_name: string;
    organoid_type: string;
}

const Realtime: React.FC = () => {
    const [experiments, setExperiments] = useState<Experiment[]>([]);
    const [selectedExpId, setSelectedExpId] = useState<number | undefined>();
    const [, setSocket] = useState<Socket | null>(null);

    const [latestImage, setLatestImage] = useState<any>(null);
    const [toxicityStream, setToxicityStream] = useState<any[]>([]);
    const [initialLoading, setInitialLoading] = useState<boolean>(false);

    useEffect(() => {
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
        fetchExperiments();
    }, []);

    useEffect(() => {
        if (!selectedExpId) return;

        let isMounted = true;
        setInitialLoading(true);

        const loadInitialData = async () => {
            try {
                const token = localStorage.getItem('token');

                // Fetch recent images
                const imgRes = await axios.get(`/api/images?experiment_id=${selectedExpId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (isMounted && imgRes.data && imgRes.data.length > 0) {
                    const recentImage = imgRes.data[0];
                    const urlRes = await axios.get(`/api/images/${recentImage.id}/url`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    if (isMounted) {
                        setLatestImage({
                            segmented_path: urlRes.data.url,
                            cell_count: '历史记录'
                        });
                    }
                }

                // Fetch toxicity curve
                const dataRes = await axios.get(`/api/toxicity-data?experiment_id=${selectedExpId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (isMounted && dataRes.data && dataRes.data.length > 0) {
                    setToxicityStream(dataRes.data);
                }
            } catch (e) {
                console.error('Initial data fetch failed', e);
            } finally {
                if (isMounted) {
                    setInitialLoading(false);
                }
            }
        };

        loadInitialData();

        // Initialize WebSocket connection
        const newSocket = io('/', { path: '/socket.io' });

        newSocket.on('connect', () => {
            console.log('Connected to WebSocket server');
            newSocket.emit('join_experiment', selectedExpId);
        });

        newSocket.on('new_image_data', (data) => {
            console.log('Received new image data via WS', data);
            setLatestImage(data);
        });

        newSocket.on('new_toxicity_data', (data) => {
            console.log('Received new toxicity data via WS', data);
            setToxicityStream(prev => [...prev, data]);
        });

        setSocket(newSocket);

        return () => {
            isMounted = false;
            newSocket.disconnect();
        };
    }, [selectedExpId]);

    const getChartOption = () => {
        const timePoints = toxicityStream.map((d, i) => d.time_point_hours ? `${d.time_point_hours}h` : `Point ${i + 1}`);
        const survivalRates = toxicityStream.map(d => d.survival_rate || 0);

        return {
            title: { text: '实时存活率监控' },
            tooltip: { trigger: 'axis' },
            xAxis: {
                type: 'category',
                data: timePoints
            },
            yAxis: {
                type: 'value',
                max: 100,
                min: 0
            },
            series: [
                {
                    name: '存活率 (%)',
                    type: 'line',
                    data: survivalRates,
                    smooth: true,
                    itemStyle: { color: '#1890ff' },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0, y: 0, x2: 0, y2: 1,
                            colorStops: [{ offset: 0, color: '#1890ff' }, { offset: 1, color: '#fff' }]
                        }
                    }
                }
            ]
        };
    };

    return (
        <div>
            <Title level={4}>实时监控中心</Title>
            <div style={{ marginBottom: 16 }}>
                请选择正在监控的实验：
                <Select
                    style={{ width: 300, marginLeft: 8 }}
                    value={selectedExpId}
                    onChange={(val) => {
                        setSelectedExpId(val);
                        setLatestImage(null);
                        setToxicityStream([]);
                    }}
                >
                    {experiments.map(exp => (
                        <Option key={exp.id} value={exp.id}>
                            [{exp.id}] {exp.drug_name} - {exp.organoid_type}
                        </Option>
                    ))}
                </Select>
            </div>

            <Row gutter={[16, 16]}>
                <Col span={12}>
                    <Card title="最新处理图像 流">
                        {initialLoading ? (
                            <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Spin tip="正在加载历史数据..." />
                            </div>
                        ) : latestImage ? (
                            <div style={{ textAlign: 'center' }}>
                                {/* Placeholder for segmented image assuming backend sends segmented_image_url or similar */}
                                <img src={latestImage.segmented_path || '/placeholder.png'} alt="Realtime Segmented" style={{ width: '100%', maxHeight: 400, objectFit: 'contain' }} />
                                <p style={{ marginTop: 8 }}>细胞总数: {latestImage.cell_count}</p>
                            </div>
                        ) : (
                            <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Empty description="暂无历史图像数据，等待新图像流接入..." />
                            </div>
                        )}
                    </Card>
                </Col>
                <Col span={12}>
                    <Card title="实时毒性曲线 (存活率)">
                        {initialLoading ? (
                            <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Spin tip="正在加载历史数据..." />
                            </div>
                        ) : toxicityStream.length > 0 ? (
                            <ReactECharts option={getChartOption()} style={{ height: 400 }} />
                        ) : (
                            <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Empty description="暂无存活率数据，等待数据流接入..." />
                            </div>
                        )}
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default Realtime;
