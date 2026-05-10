import React, { useState, useCallback, useEffect } from 'react'
import { StyleSheet, View, FlatList, Pressable } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { brandPrimary, brandPrimaryTap, brandSecondary } from '../../styles/GlobalStyles'
import TextRegular from '../../components/TextRegular'
import TextSemiBold from '../../components/TextSemibold'
import TextError from '../../components/TextError'
import { getAddresses, setDefault, deleteAddress } from '../../api/AddressEndpoints'
import { showMessage } from 'react-native-flash-message'
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import DeleteModal from '../../components/DeleteModal'
import DefaultModal from '../../components/DefaultModal'


export default function AddressScreen({ navigation, route }) {
  const [addresses, setAddresses] = useState([])
  const [error, setError] = useState(null)
  const [addressToBeDeleted, setAddressToBeDeleted] = useState(null)
  const [addressToBeDefault, setAddressToBeDefault] = useState(null)

  const fetchAddresses = useCallback(async () => {
    try {
      const fetchedAddress = await getAddresses(route, route.params.id)
      setAddresses(fetchedAddress)
    } catch (error) {
      showMessage({
        message: `There was an error while retrieving addresses. ${error} `,
        type: 'error',
        style: flashStyle,
        titleStyle: flashTextStyle
      })
    }
  }, [route])

  useEffect(
    useCallback(() => {
    fetchAddresses()
    }, [fetchAddresses])
  )

  const renderHeader = () => {
      return (
        <View>
          <TextSemiBold textStyle={styles.textTitle}>Mis direcciones</TextSemiBold>
        </View>
      )
    }


  const renderAddress = ({ item }) => {
      return (
        <View style={styles.row}>

            <View style={styles.aliasContainer}>
              <TextSemiBold numberOfLines={1}>
                {item.alias}
              </TextSemiBold>
            </View>

            <View style={styles.addressContainer}>
              <TextRegular numberOfLines={1}>
                {item.street}, {item.city}, {item.province}, {item.zipCode}
              </TextRegular>
            </View>
            { item.isDefault ? 
            <MaterialCommunityIcons name="star" size={24} color={brandPrimary} />
            : <Ionicons name="star-outline" size={24} color={brandPrimary} onPress={() => 
              setAddressToBeDefault(item)}/>}
            <Ionicons name="trash-outline" size={24} color={brandPrimary} 
              onPress={() => setAddressToBeDeleted(item)} />
        </View>
     )
    }

  const removeAddress = async (order) => {
    try {
      await deleteAddress(order.id)
      await fetchAddresses()
      setAddressToBeDeleted(null)
      showMessage({
        message: `Address succesfully removed`,
        type: 'success',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
    } catch (error) {
      console.log(error)
      setAddressToBeDeleted(null)
      showMessage({
        message: `Address could not be removed.`,
        type: 'error',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
    }
  }

    const defaultAddress = async (order) => {
    try {
      await setDefault(order.id)
      await fetchAddresses()
      setAddressToBeDefault(null)
      showMessage({
        message: `Address succesfully default`,
        type: 'success',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
    } catch (error) {
      console.log(error)
      setAddressToBeDefault(null)
      showMessage({
        message: `Address could not be default.`,
        type: 'error',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
    }
  }


        

const renderEmptyAddressList = () => {
    return (
      <TextRegular textStyle={styles.emptyList}>
        This user has no address yet.
      </TextRegular>
    )
  }

  return (
    <View style={styles.container}>
      <FlatList
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyAddressList}
          style={styles.container}
          data={addresses}
          renderItem={renderAddress}
          keyExtractor={item => item.id.toString()}
        />
        <Pressable
        onPress={() => navigation.navigate('AddressDetailScreen', { id: route.params.id })}
        style={({ pressed }) => [
          {
            backgroundColor: pressed
              ? brandPrimaryTap
              : brandPrimary
          },
          styles.button
        ]}>
        {<TextRegular textStyle={styles.textButtom}>
          Añadir dirección
        </TextRegular> }
      </Pressable>
      <DeleteModal
        isVisible={addressToBeDeleted !== null}
        onCancel={() => setAddressToBeDeleted(null)}
        onConfirm={() => removeAddress(addressToBeDeleted)}>
      </DeleteModal>
      <DefaultModal
        isVisible={addressToBeDefault !== null}
        onCancel={() => setAddressToBeDefault(null)}
        onConfirm={() => defaultAddress(addressToBeDefault)}>
      </DefaultModal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
aliasContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  addressContainer: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  row: {
    width: '100%',
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginBottom: 5,
    flexDirection: 'row',
    alignItems: 'center'
  },
  textTitle: {
    fontSize: 20,
    color: 'black',
    margin: 15
  },
  emptyList: {
    textAlign: 'center',
    padding: 50
  },
  button: {
    textAlign: 'center',
    borderRadius: 8,
    marginBottom: 5,
    height: 40,
    width: '13%',
    padding: 10,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center'
  },
  text: {
    fontSize: 16,
    color: brandSecondary,
    textAlign: 'center',
    marginLeft: 5
  },
  textButtom: {
    fontSize: 16,
    color: brandSecondary,
    textAlign: 'center'
  }
})
