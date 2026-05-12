import { useEffect, useState } from 'react'
import { Card, Table, Button, Tag, Space, message, Modal, Descriptions } from 'antd'
import { PlusOutlined, EyeOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useOrderStore } from '../../stores/orderStore'
import { useWarehouseStore } from '../../stores/warehouseStore'
import { useGoodsStore } from '../../stores/goodsStore'
import type { InboundOrder, InboundItem } from '../../types'

export default function InboundPage() {
  const navigate = useNavigate()
  const { inboundOrders, inboundItems, loadInboundOrders } = useOrderStore()
  const { locations, loadLocations } = useWarehouseStore()
  const { goodsList, loadGoods } = useGoodsStore()

  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<InboundOrder | null>(null)

  useEffect(() => {
    loadInboundOrders()
    loadLocations()
    loadGoods()
  }, [loadInboundOrders, loadLocations, loadGoods])

  const detailItems = selectedOrder
    ? inboundItems.filter((item) => item.orderId === selectedOrder.id)
    : []

  const goodsMap = new Map(goodsList.map((g) => [g.id, g.name]))
  const locationMap = new Map(locations.map((l) => [l.id, l.code]))

  const columns = [
    {
      title: '单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 180,
    },
    {
      title: '操作人',
      dataIndex: 'operator',
      key: 'operator',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          completed: 'green',
          pending: 'orange',
        }
        const labelMap: Record<string, string> = {
          completed: '已完成',
          pending: '待处理',
        }
        return <Tag color={colorMap[status]}>{labelMap[status] || status}</Tag>
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: unknown, record: InboundOrder) => (
        <Button
          type="link"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => {
            setSelectedOrder(record)
            setDetailModalOpen(true)
          }}
        >
          查看
        </Button>
      ),
    },
  ]

  const detailColumns = [
    {
      title: '货物名称',
      dataIndex: 'goodsId',
      key: 'goodsId',
      width: 150,
      render: (goodsId: string) => goodsMap.get(goodsId) || '-',
    },
    {
      title: '库位',
      dataIndex: 'locationId',
      key: 'locationId',
      width: 120,
      render: (locationId: string) => locationMap.get(locationId) || '-',
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
    },
    {
      title: '批次',
      dataIndex: 'batchNo',
      key: 'batchNo',
      width: 120,
    },
  ]

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>入库管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/inbound/new')}>
          新增入库
        </Button>
      </div>

      <Card>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={inboundOrders}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
        />
      </Card>

      <Modal
        title="入库单详情"
        open={detailModalOpen}
        onCancel={() => {
          setDetailModalOpen(false)
          setSelectedOrder(null)
        }}
        footer={null}
        width={720}
        destroyOnClose
      >
        {selectedOrder && (
          <>
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="单号">{selectedOrder.orderNo}</Descriptions.Item>
              <Descriptions.Item label="操作人">{selectedOrder.operator}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={selectedOrder.status === 'completed' ? 'green' : 'orange'}>
                  {selectedOrder.status === 'completed' ? '已完成' : '待处理'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">{selectedOrder.createdAt}</Descriptions.Item>
              <Descriptions.Item label="备注" span={2}>{selectedOrder.remark || '-'}</Descriptions.Item>
            </Descriptions>
            <h4 style={{ marginBottom: 12 }}>入库明细</h4>
            <Table
              rowKey="id"
              columns={detailColumns}
              dataSource={detailItems}
              pagination={false}
              size="small"
            />
          </>
        )}
      </Modal>
    </div>
  )
}