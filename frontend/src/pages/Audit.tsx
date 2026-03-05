import React, { useEffect, useState } from 'react';
import { Typography, Table, Spin, message, Tag } from 'antd';
import axios from 'axios';

const { Title } = Typography;

interface AuditLog {
    id: number;
    action: string;
    details: string;
    timestamp: string;
    User: {
        id: number;
        username: string;
    } | null;
}

const Audit: React.FC = () => {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchAuditLogs = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/audit', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setLogs(res.data);
        } catch (error: any) {
            console.error('Failed to fetch audit logs', error);
            if (error.response?.status === 403) {
                message.error('无权访问系统审计日志，请联系管理员');
            } else {
                message.error('无法加载系统日志');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAuditLogs();
    }, []);

    const columns = [
        {
            title: '日志 ID',
            dataIndex: 'id',
            key: 'id',
            width: 80,
        },
        {
            title: '操作时间',
            dataIndex: 'timestamp',
            key: 'timestamp',
            width: 180,
            render: (text: string) => new Date(text).toLocaleString(),
        },
        {
            title: '操作用户',
            key: 'user',
            width: 150,
            render: (record: AuditLog) => (
                record.User ? <Tag color="blue">{record.User.username} (ID: {record.User.id})</Tag> : <Tag color="default">系统 / 匿名</Tag>
            )
        },
        {
            title: '操作类型',
            dataIndex: 'action',
            key: 'action',
            width: 200,
            render: (text: string) => <Tag color="cyan">{text}</Tag>
        },
        {
            title: '详细信息',
            dataIndex: 'details',
            key: 'details',
            render: (text: string) => <span style={{ fontFamily: 'monospace', fontSize: 13 }}>{text || '-'}</span>
        }
    ];

    return (
        <div>
            <Title level={4}>系统审计日志</Title>
            <div style={{ background: '#fff', padding: 16 }}>
                {loading ? (
                    <div style={{ textAlign: 'center', margin: '50px 0' }}>
                        <Spin />
                    </div>
                ) : (
                    <Table
                        dataSource={logs}
                        columns={columns}
                        rowKey="id"
                        pagination={{ pageSize: 15 }}
                        size="small"
                        bordered
                    />
                )}
            </div>
        </div>
    );
};

export default Audit;
