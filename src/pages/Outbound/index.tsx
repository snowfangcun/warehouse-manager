import { useEffect, useState, useMemo } from 'react'
import { Card, Table, Button, Tag, Space, message, Modal, Descriptions } from 'antd'
import { PlusOutlined, EyeOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useOrderStore } from '../../stores/orderStore'
import { useGoodsStore } from '../../stores/goodsStore'
import { useWarehouseStore } from '../../stores/warehouseStore'
import type { OutboundOrder, OutboundItem } from '../../types'

export default function OutboundPage() {
  const navigate = useNavigate()
  const { outboundOrders, outboundItems, loadOutboundOrders } = useOrderStore()
  const { goodsList, loadGoods } = useGoodsStore()
  const { locations, loadLocations } = useWarehouseStore()

  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<OutboundOrder | null>(null)

  useEffect(() => {
    loadOutboundOrders()
    loadGoods()
    loadLocations()
  }, [loadOutboundOrders, loadGoods, loadLocations])

  const orderItemsMap = useMemo(() => {
    const map = new Map<string, OutboundItem[]>()
    for (const item of outboundItems) {
      const existing = map.get(item.orderId) || []
      existing.push(item)
      map.set(item.orderId, existing)
    }
    return map
  }, [outboundItems])

  const getGoodsName = (goodsId: string) => {
    const goods = goodsList.find((g) => g.id === goodsId)
    return goods ? goods.name : '-'
  }

  const getLocationCode = (locationId: string) => {
    const location = locations.find((l) => l.id === locationId)
    return location ? location.code : '-'
  }

  function handleViewDetail(record: OutboundOrder) {
    setSelectedOrder(record)
    setDetailModalOpen(true)
  }

  const columns = [
    {
      title: '单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 200,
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
      render: (status: string) => (
        <Tag color={status === 'completed' ? 'green' : 'orange'}>
          {status === 'completed' ? '已完成' : '待处理'}
        </Tag>
      ),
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
      render: (_: unknown, record: OutboundOrder) => (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
          查看
        </Button>
      ),
    },
  ]

  const detailItems = selectedOrder
    ? orderItemsMap.get(selectedOrder.id) || []
    : []

  return (
    <Card
      title="出库记录"
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/outbound/new')}>
          新增出库
        </Button>
      }
    >
      <Table
        dataSource={outboundOrders}
        columns={columns}
        rowKey="id"
        pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
      />

      <Modal
        title="出库单详情"
        open={detailModalOpen}
        onCancel={() => {
          setDetailModalOpen(false)
          setSelectedOrder(null)
        }}
        footer={<Button onClick={() => { setDetailModalOpen(false); setSelectedOrder(null) }}>关闭</Button>}
        width={700}
        destroyOnClose
      >
        {selectedOrder && (
          <>
            <Descriptions bordered column={2} size="small" style={{ marginBottom: 16 }}>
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
            <h4 style={{ marginBottom: 12 }}>出库明细</h4>
            <Table
              dataSource={detailItems}
              columns={[
                { title: '货物', dataIndex: 'goodsId', key: 'goodsId', render: (id: string) => getGoodsName(id) },
                { title: '库位', dataIndex: 'locationId', key: 'locationId', render: (id: string) => getLocationCode(id) },
                { title: '数量', dataIndex: 'quantity', key: 'quantity' },
              ]}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </>
        )}
      </Modal>
    </Card>
  )
}