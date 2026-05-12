import { useEffect, useState, useMemo, useCallback } from 'react'
import { Card, Form, Input, InputNumber, Select, Button, Table, Space, message } from 'antd'
import { PlusOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useOrderStore } from '../../stores/orderStore'
import { useGoodsStore } from '../../stores/goodsStore'
import { useWarehouseStore } from '../../stores/warehouseStore'
import { useInventoryStore } from '../../stores/inventoryStore'
import type { OutboundItem } from '../../types'

interface ItemRow {
  key: string
  goodsId: string
  locationId: string
  quantity: number
}

export default function NewOutboundPage() {
  const navigate = useNavigate()
  const { createOutboundOrder } = useOrderStore()
  const { goodsList, loadGoods } = useGoodsStore()
  const { locations, loadLocations } = useWarehouseStore()
  const { inventoryList, loadInventory } = useInventoryStore()

  const [form] = Form.useForm()
  const [items, setItems] = useState<ItemRow[]>([
    { key: '1', goodsId: '', locationId: '', quantity: 1 },
  ])

  useEffect(() => {
    loadGoods()
    loadLocations()
    loadInventory()
  }, [loadGoods, loadLocations, loadInventory])

  const getAvailableLocations = useCallback((goodsId: string) => {
    if (!goodsId) return []
    const availableLocationIds = inventoryList
      .filter((inv) => inv.goodsId === goodsId && inv.quantity > 0)
      .map((inv) => inv.locationId)
    return locations.filter((loc) => availableLocationIds.includes(loc.id))
  }, [inventoryList, locations])

  function handleAddRow() {
    const newKey = String(Date.now())
    setItems((prev) => [...prev, { key: newKey, goodsId: '', locationId: '', quantity: 1 }])
  }

  function handleDeleteRow(key: string) {
    setItems((prev) => prev.filter((item) => item.key !== key))
  }

  function handleItemChange(key: string, field: keyof ItemRow, value: string | number) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item
        if (field === 'goodsId') {
          return { ...item, goodsId: value as string, locationId: '' }
        }
        return { ...item, [field]: value }
      })
    )
  }

  function handleSubmit() {
    form.validateFields().then((values) => {
      const validItems = items.filter((item) => item.goodsId && item.locationId && item.quantity > 0)
      if (validItems.length === 0) {
        message.warning('请添加至少一条出库明细')
        return
      }
      createOutboundOrder(
        { operator: values.operator, remark: values.remark || '' },
        validItems.map((item) => ({
          goodsId: item.goodsId,
          locationId: item.locationId,
          quantity: item.quantity,
        }))
      )
      message.success('出库单创建成功')
      navigate('/outbound')
    })
  }

  const itemColumns = [
    {
      title: '货物',
      dataIndex: 'goodsId',
      key: 'goodsId',
      width: 200,
      render: (_: unknown, record: ItemRow) => (
        <Select
          placeholder="请选择货物"
          value={record.goodsId || undefined}
          onChange={(value) => handleItemChange(record.key, 'goodsId', value)}
          style={{ width: '100%' }}
          showSearch
          filterOption={(input, option) =>
            (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
          }
        >
          {goodsList.map((goods) => (
            <Select.Option key={goods.id} value={goods.id}>
              {goods.name}
            </Select.Option>
          ))}
        </Select>
      ),
    },
    {
      title: '库位',
      dataIndex: 'locationId',
      key: 'locationId',
      width: 200,
      render: (_: unknown, record: ItemRow) => {
        const availableLocations = getAvailableLocations(record.goodsId)
        return (
          <Select
            placeholder="请选择库位"
            value={record.locationId || undefined}
            onChange={(value) => handleItemChange(record.key, 'locationId', value)}
            style={{ width: '100%' }}
            disabled={!record.goodsId}
            notFoundContent={record.goodsId ? '该货物无可用库存' : '请先选择货物'}
          >
            {availableLocations.map((loc) => (
              <Select.Option key={loc.id} value={loc.id}>
                {loc.code}
              </Select.Option>
            ))}
          </Select>
        )
      },
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 120,
      render: (_: unknown, record: ItemRow) => (
        <InputNumber
          min={1}
          value={record.quantity}
          onChange={(value) => handleItemChange(record.key, 'quantity', value || 0)}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: unknown, record: ItemRow) => (
        <Button
          type="link"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDeleteRow(record.key)}
          disabled={items.length === 1}
        />
      ),
    },
  ]

  return (
    <Card title="新增出库单">
      <Form form={form} layout="vertical" style={{ maxWidth: 600, marginBottom: 24 }}>
        <Form.Item name="operator" label="操作人" rules={[{ required: true, message: '请输入操作人' }]}>
          <Input placeholder="请输入操作人" />
        </Form.Item>
        <Form.Item name="remark" label="备注">
          <Input.TextArea rows={3} placeholder="请输入备注信息" />
        </Form.Item>
      </Form>

      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h4 style={{ margin: 0 }}>出库明细</h4>
        <Button type="dashed" icon={<PlusOutlined />} onClick={handleAddRow}>
          添加明细行
        </Button>
      </div>

      <Table
        dataSource={items}
        columns={itemColumns}
        rowKey="key"
        pagination={false}
        style={{ marginBottom: 24 }}
      />

      <Button type="primary" icon={<SaveOutlined />} onClick={handleSubmit} size="large">
        提交出库单
      </Button>
    </Card>
  )
}