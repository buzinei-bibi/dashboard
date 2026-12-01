import React from "react";
import Card from "../../components/layout/card/card";
import { Link, useNavigate, useParams } from "react-router-dom";
import Input from "../../components/ui/input";
import ImageUpload from "../../components/ui/image-upload";
import Label from "../../components/ui/label";
import Button from "../../components/ui/button";
import Textarea from "../../components/ui/textarea";
import Select from "../../components/ui/select";
import marcasService from "../../services/marcas-service";
import produtosService from "../../services/produtos-service";
import { toast } from "react-toastify";
import Loading from "../../components/loading";

const ProductsForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = React.useState(true);
  const [produto, setProduto] = React.useState({
    ID_PRODUTO: "",
    PRODUTO: "",
    DESCRICAO: "",
    QUANTIDADE: "0",
    PRECO_UNIT: "0,00",
    IMAGEM: "",
    MARCA: {
      ID_MARCA: "",
      MARCA: ""
    },
  });
  const [marcas, setMarcas] = React.useState([])

  // Função para carregar as Marcas
  const carregarMarcas = async () => {
    const dados = await marcasService.getAll();
    setMarcas(dados.data);
  }

  const marcasOptions = marcas.map((item) => ({
    value: item.ID_MARCA,
    label: item.MARCA,
  }))

  React.useEffect(() => {
    // Carregar marcas
    carregarMarcas();
    // Verifica se é Novo ou Edit
    if (!id) {
      setLoading(false);
      return;
    }
    // Função para carregar registros da tabela
    const carregarForm = async () => {
      const dados = await produtosService.getById(id);
      setProduto({
        ID_PRODUTO: dados.data[0]["ID_PRODUTO"],
        PRODUTO: dados.data[0]["PRODUTO"],
        DESCRICAO: dados.data[0]["DESCRICAO"],
        QUANTIDADE: dados.data[0]["QUANTIDADE"],
        PRECO_UNIT: dados.data[0]["PRECO_UNIT"],
        // link da imagem salva (vem da API); se não tiver, fica vazio
        IMAGEM: dados.data[0]["IMAGEM"] ?? "",
        MARCA: {
          ID_MARCA: dados.data[0]["MARCA"]["ID_MARCA"],
          MARCA: dados.data[0]["MARCA"]["MARCA"]
        },
      });
    }
    // Executar função carregarForm()
    carregarForm();
    setLoading(false);
  }, []);

  const handleSubmit = async (e) => {
    // Desativar função de mudar de página ao clicar no Salvar
    e.preventDefault();
    setLoading(true);

    try {
      let response;
      // Se tiver variável ID, significa UPDATE
      if (id) {
        // UPDATE - PUT
        response = await produtosService.update(id, produto);
      } else {
        // CREATE - POST
        response = await produtosService.create(produto);
      }

      // Recuperar resposta da API
      // a mensagem pode vir em "message" (nossa api) ou em "data" (api do professor)
      const { message, data } = response;
      // Redicionar para lista principal
      navigate("/produtos");
      // Exibir mensagem de sucesso
      toast.success(message || (typeof data === "string" ? data : "Salvo com sucesso!"));
    } catch (error) {
      // Exibir mensagem de erro
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading ? (
        <Loading />
      ) : (
        <Card title="Informações de Produto">
          <form
            onSubmit={handleSubmit}
            className="w-full flex flex-col gap-4"
          >
            {/* no celular a foto fica em cima e os campos embaixo */}
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Foto */}
              <div className="flex justify-center sm:block">
                <ImageUpload
                  value={produto.IMAGEM}
                  onChange={(base64) =>
                    setProduto({
                      ...produto,
                      IMAGEM: base64,
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-4 w-full">
                <div className="flex flex-col md:flex-row w-full gap-4">
                  {/* Produto */}
                  <div className="w-full">
                    <Label htmlFor="produto" required>
                      Produto
                    </Label>
                    <Input
                      required={true}
                      name="produto"
                      placeholder="Produto"
                      value={produto.PRODUTO}
                      onChange={(e) => {
                        setProduto({
                          ...produto,
                          PRODUTO: e.target.value,
                        });
                      }}
                    />
                  </div>
                  {/* Marca */}
                  <div className="w-full">
                    <Label htmlFor="marca" required>
                      Marca
                    </Label>
                    <Select
                      required
                      name="marca"
                      value={produto.MARCA.ID_MARCA}
                      onChange={(e) =>
                        setProduto({
                          ...produto,
                          MARCA: {
                            ...produto.MARCA,
                            ID_MARCA: e.target.value,
                          },
                        })
                      }
                      options={marcasOptions}
                      placeholder="Selecione uma marca"
                    />
                  </div>
                </div>

                <div className="flex flex-col md:flex-row w-full gap-4">
                  {/* QUANTIDADE */}
                  <div className="w-full">
                    <Label htmlFor="quantidade" required>Quantidade</Label>

                    <Input
                      required={true}
                      type="number"
                      id="quantidade"
                      name="quantidade"
                      value={produto.QUANTIDADE}
                      onChange={(e) => {
                        setProduto({
                          ...produto,
                          QUANTIDADE: e.target.value,
                        });
                      }}
                    />
                  </div>
                  {/* PRECO_UNIT */}
                  <div className="w-full">
                    <Label htmlFor="preco_unit">Preço Unit</Label>
                    <Input
                      id="preco_unit"
                      name="preco_unit"
                      placeholder="999,99"
                      mask={'money'}
                      value={produto.PRECO_UNIT}
                      onChange={(e) => {
                        setProduto({
                          ...produto,
                          PRECO_UNIT: e.target.value,
                        });
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Descrição */}
            <div>
              <Label htmlFor="descricao" required>Descrição</Label>

              <Textarea
                required={true}
                id="descricao"
                name="descricao"
                value={produto.DESCRICAO}
                onChange={(e) => {
                  setProduto({
                    ...produto,
                    DESCRICAO: e.target.value,
                  });
                }}
                rows={5}
                maxLength={500}
              />
            </div>

            {/* Botões */}
            <div className="md:col-span-2 flex gap-2 pt-2">
              <Link to="/produtos">
                <Button
                  className="
                            border border-purple-200 dark:border-white/15 text-purple-700 dark:text-purple-200 hover:bg-purple-200/40 dark:hover:bg-white/10
                            "
                >
                  cancelar
                </Button>
              </Link>

              <Button
                type="submit"
                className="
                            btn-primary
                        "
              >
                enviar
              </Button>
            </div>
          </form>
        </Card>
      )}
    </>
  );
};

export default ProductsForm;
