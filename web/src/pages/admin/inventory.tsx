import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { apiClient } from '../../lib/api-client';
import toast from 'react-hot-toast';

export default function AdminInventory() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data: products, isLoading } = useQuery(
    ['products', page],
    () => apiClient.getProducts(page, 20),
    { keepPreviousData: true }
  );

  const updateMutation = useMutation(
    ({ productId, qty }: { productId: string; qty: number }) =>
      apiClient.updateInventory(productId, qty),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['products']);
        toast.success('Inventory updated');
      },
      onError: () => {
        toast.error('Failed to update inventory');
      },
    }
  );

  const [editing, setEditing] = useState<{ [key: string]: number }>({});

  const handleUpdate = (productId: string) => {
    const qty = editing[productId];
    if (qty === undefined || qty < 0) {
      toast.error('Invalid quantity');
      return;
    }
    updateMutation.mutate({ productId, qty });
    setEditing({ ...editing, [productId]: undefined });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Inventory Management</h1>

      {isLoading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-4">Product</th>
                <th className="text-left p-4">SKU</th>
                <th className="text-left p-4">Current Stock</th>
                <th className="text-left p-4">Reserved</th>
                <th className="text-left p-4">Available</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products?.products?.map((product: any) => {
                const currentQty = product.inventory?.qty || 0;
                const reserved = product.inventory?.reserved || 0;
                const available = currentQty - reserved;
                const isEditing = editing[product.id] !== undefined;

                return (
                  <tr key={product.id} className="border-b">
                    <td className="p-4">{product.name}</td>
                    <td className="p-4">{product.sku}</td>
                    <td className="p-4">{currentQty}</td>
                    <td className="p-4">{reserved}</td>
                    <td className="p-4">{available}</td>
                    <td className="p-4">
                      {isEditing ? (
                        <div className="flex gap-2">
                          <input
                            type="number"
                            min="0"
                            value={editing[product.id] || currentQty}
                            onChange={(e) =>
                              setEditing({
                                ...editing,
                                [product.id]: parseInt(e.target.value) || 0,
                              })
                            }
                            className="input w-24"
                          />
                          <button
                            onClick={() => handleUpdate(product.id)}
                            className="btn btn-primary text-sm"
                          >
                            Save
                          </button>
                          <button
                            onClick={() =>
                              setEditing({ ...editing, [product.id]: undefined })
                            }
                            className="btn btn-secondary text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() =>
                            setEditing({ ...editing, [product.id]: currentQty })
                          }
                          className="btn btn-secondary text-sm"
                        >
                          Update
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

