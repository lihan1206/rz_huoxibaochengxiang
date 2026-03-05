import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Modal, Form, Input, InputNumber, Select, Tag, Popconfirm, message } from 'antd';
import { PlusOutlined, PlayCircleOutlined, StopOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import api from '../utils/api';

const { Option } = Select;

const Experiments: React.FC = () => {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const navigate = useNavigate();

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await api.get('/experiments');
            setData(res as any);
        } catch (error) {
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreate = async (values: any) => {
        try {
            await api.post('/experiments', values);
            message.success('创建实验成功');
            setIsModalVisible(false);
            form.resetFields();
            fetchData();
        } catch (error) {
        }
    };

    const handleUpdateStatus = async (id: number, status: string) => {
        try {
            await api.put(`/experiments/${id}/status`, { status });
            message.success(`实验状态已更新为: ${status}`);
            fetchData();
        } catch (error) {
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await api.delete(`/experiments/${id}`);
            message.success('删除实验成功');
            fetchData();
        } catch (error) {
        }
    };

    const columns = [
        { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
        { title: '药物名称', dataIndex: 'drug_name', key: 'drug_name' },
        {
            title: '浓度',
            key: 'concentration',
            render: (_: any, record: any) => `${record.concentration} ${record.concentration_unit}`
        },
        { title: '类器官类型', dataIndex: 'organoid_type', key: 'organoid_type' },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                let color = status === '已完成' ? 'green' : status === '进行中' ? 'blue' : status === '已停止' ? 'red' : 'default';
                return <Tag color={color}>{status}</Tag>;
            }
        },
        {
            title: '开始时间',
            dataIndex: 'start_time',
            key: 'start_time',
            render: (val: string) => val ? dayjs(val).format('YYYY-MM-DD HH:mm:ss') : '-'
        },
        {
            title: '操作',
            key: 'action',
            render: (_: any, record: any) => (
                <Space size="middle">
                    <Button type="link" icon={<EyeOutlined />} onClick={() => navigate(`/experiments/${record.id}`)}>
                        详情
                    </Button>
                    {record.status === '未启动' && (
                        <Button type="link" style={{ color: '#52c41a' }} icon={<PlayCircleOutlined />} onClick={() => handleUpdateStatus(record.id, '进行中')}>
                            启动
                        </Button>
                    )}
                    {record.status === '进行中' && (
                        <Button type="link" danger icon={<StopOutlined />} onClick={() => handleUpdateStatus(record.id, '已停止')}>
                            停止
                        </Button>
                    )}
                    <Popconfirm
                        title="确认删除该实验记录？"
                        description="删除后相关图像和分析数据将无法恢复。"
                        onConfirm={() => handleDelete(record.id)}
                        okText="确定"
                        cancelText="取消"
                    >
                        <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <h2>实验管理</h2>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>
                    新建实验
                </Button>
            </div>

            <Table
                columns={columns}
                dataSource={data}
                rowKey="id"
                loading={loading}
                pagination={{ pageSize: 10 }}
            />

            <Modal
                title="新建实验"
                open={isModalVisible}
                onOk={() => form.submit()}
                onCancel={() => setIsModalVisible(false)}
                destroyOnClose
            >
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item name="drug_name" label="药物名称" rules={[{ required: true }]}>
                        <Input placeholder="例如: 顺铂 (Cisplatin)" />
                    </Form.Item>
                    <Form.Item name="concentration" label="药物浓度" rules={[{ required: true }]}>
                        <InputNumber style={{ width: '100%' }} placeholder="例如: 10.5" />
                    </Form.Item>
                    <Form.Item name="organoid_type" label="类器官类型" rules={[{ required: true }]}>
                        <Select placeholder="选择类器官类型">
                            <Option value="肺癌类器官">肺癌类器官</Option>
                            <Option value="乳腺癌类器官">乳腺癌类器官</Option>
                            <Option value="肝癌类器官">肝癌类器官</Option>
                            <Option value="直肠癌类器官">直肠癌类器官</Option>
                            <Option value="正常肠道类器官">正常肠道类器官</Option>
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default Experiments;
